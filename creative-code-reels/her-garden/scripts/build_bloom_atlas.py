#!/usr/bin/env python3
"""
Procedural Flower & Hue-Shifted Atlas Builder for Ekta's Garden.
Generates 12 procedural flowers (day + night twins) at 2x (720x880 -> 360x440),
creates 3 relative hue-shifted photo flower variants (pink_rose, blush_rose, white_peony),
and combines everything beneath public/night/daynight-atlas.png into
public/night/bloom-atlas.webp + src/night/bloom-atlas.json.
"""

import os
import json
import math
import colorsys
import numpy as np
from PIL import Image, ImageFilter

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ORIG_ATLAS_PATH = os.path.join(ROOT, 'public', 'night', 'daynight-atlas.png')
ORIG_JSON_PATH = os.path.join(ROOT, 'src', 'night', 'daynight-atlas.json')
OUT_ATLAS_PATH = os.path.join(ROOT, 'public', 'night', 'bloom-atlas.webp')
OUT_JSON_PATH = os.path.join(ROOT, 'src', 'night', 'bloom-atlas.json')
PREVIEW_PATH = os.path.join(ROOT, 'scripts', 'preview_new_flowers.png')

W2, H2 = 720, 880
W1, H1 = 360, 440

# Precompute coordinate grid for 720x880
YY, XX = np.mgrid[0:H2, 0:W2].astype(np.float32)


def smoothstep(a, b, x):
    t = np.clip((x - a) / (b - a + 1e-8), 0.0, 1.0)
    return t * t * (3.0 - 2.0 * t)


def alpha_over(dst, src):
    """Composite RGBA float32 src over dst in-place."""
    sa = src[..., 3:4]
    da = dst[..., 3:4]
    out_a = sa + da * (1.0 - sa)
    safe_a = np.maximum(out_a, 1e-6)
    out_rgb = (src[..., :3] * sa + dst[..., :3] * da * (1.0 - sa)) / safe_a
    dst[..., :3] = np.where(out_a > 1e-5, out_rgb, 0.0)
    dst[..., 3:4] = out_a
    return dst


def make_layer():
    return np.zeros((H2, W2, 4), dtype=np.float32)


def draw_curve_stem(canvas, pts, width_bot, width_top, col_dark, col_lit):
    """Draw a smooth shaded curved stem through control points [(x, y), ...]."""
    pts = np.asarray(pts, dtype=np.float32)
    # Sample dense polyline via quadratic/Catmull interpolation
    ts = np.linspace(0, 1, 220, dtype=np.float32)
    xs = np.interp(ts, np.linspace(0, 1, len(pts)), pts[:, 0])
    ys = np.interp(ts, np.linspace(0, 1, len(pts)), pts[:, 1])
    # Smooth control curve
    if len(pts) >= 3:
        # simple Bezier-like smoothing
        xs = np.convolve(np.pad(xs, 12, mode='edge'), np.ones(25) / 25, mode='valid')
        ys = np.convolve(np.pad(ys, 12, mode='edge'), np.ones(25) / 25, mode='valid')

    # Bounding box optimization
    x0 = max(0, int(xs.min() - width_bot - 6))
    x1 = min(W2, int(xs.max() + width_bot + 6))
    y0 = max(0, int(ys.min() - 6))
    y1 = min(H2, int(ys.max() + 6))
    gx = XX[y0:y1, x0:x1, None]
    gy = YY[y0:y1, x0:x1, None]

    # Distance to dense points
    dx = gx - xs[None, None, :]
    dy = gy - ys[None, None, :]
    d2 = dx * dx + dy * dy
    idx = np.argmin(d2, axis=2)
    min_d = np.sqrt(np.take_along_axis(d2, idx[:, :, None], axis=2)[:, :, 0])
    t_closest = idx / (len(xs) - 1.0)
    rad = width_bot * (1.0 - t_closest) + width_top * t_closest
    alpha = smoothstep(rad + 1.4, rad - 1.4, min_d)

    cx_closest = xs[idx]
    side = np.clip((XX[y0:y1, x0:x1] - cx_closest) / np.maximum(rad, 1e-3), -1.0, 1.0)
    cyl = 0.5 + 0.5 * np.sqrt(np.maximum(0.0, 1.0 - side * side))
    lit_mix = np.clip(0.55 - side * 0.35, 0.0, 1.0) * cyl

    rgb = col_dark[None, None, :] * (1.0 - lit_mix[:, :, None]) + col_lit[None, None, :] * lit_mix[:, :, None]
    patch = np.zeros((y1 - y0, x1 - x0, 4), dtype=np.float32)
    patch[..., :3] = rgb
    patch[..., 3] = alpha
    canvas[y0:y1, x0:x1] = alpha_over(canvas[y0:y1, x0:x1].copy(), patch)


def draw_leaf(canvas, bx, by, angle, length, width, col_base, col_tip, col_vein, serration=0.0, night=False):
    """Draw a shaded botanical leaf starting at (bx, by) along `angle`."""
    ca, sa = math.cos(angle), math.sin(angle)
    tx, ty = bx + ca * length, by + sa * length
    pad = width * 1.4 + 20
    x0 = max(0, int(min(bx, tx) - pad))
    x1 = min(W2, int(max(bx, tx) + pad))
    y0 = max(0, int(min(by, ty) - pad))
    y1 = min(H2, int(max(by, ty) + pad))
    if x1 <= x0 or y1 <= y0:
        return

    dx = XX[y0:y1, x0:x1] - bx
    dy = YY[y0:y1, x0:x1] - by
    # Local coordinates: u along length [0..1], v perpendicular
    u = (dx * ca + dy * sa) / length
    v = (-dx * sa + dy * ca) / width
    # Gentle natural curve in leaf
    uc = np.clip(u, 0.0, 1.0)
    v_bent = v - 0.12 * np.sin(uc * math.pi)
    # Leaf half-width envelope (safe non-negative base before fractional power)
    env = np.power(np.maximum(0.0, np.sin(uc * math.pi)), 0.72) * (1.0 - 0.25 * uc)
    if serration > 0:
        env = env * (1.0 + serration * np.sin(uc * 28.0) * smoothstep(0.15, 0.35, u) * smoothstep(0.98, 0.8, u))
    in_u = (u >= -0.02) & (u <= 1.02)
    dist_edge = np.abs(v_bent) - env
    # pixel width scaling
    px_scale = 2.0 / width
    alpha = smoothstep(px_scale, -px_scale, dist_edge) * smoothstep(-0.02, 0.03, u) * smoothstep(1.03, 0.96, u)
    alpha = np.where(in_u, alpha, 0.0)

    # Leaf shading + midrib + diagonal veins
    midrib = np.exp(-((v_bent / 0.055) ** 2)) * smoothstep(0.0, 0.1, u) * smoothstep(0.98, 0.75, u)
    vein_coord = uc * 8.5 - np.abs(v_bent) * 3.8
    veins = (np.exp(-(((vein_coord % 1.0) - 0.5) / 0.10) ** 2)) * smoothstep(0.05, 0.2, np.abs(v_bent)) * smoothstep(0.95, 0.7, np.abs(v_bent) / np.maximum(env, 1e-3))

    fold = 0.88 + 0.18 * np.sign(v_bent) * np.sqrt(np.clip(np.abs(v_bent), 0, 1))
    rgb = (
        col_base[None, None, :] * (1.0 - uc[:, :, None] * 0.65)
        + col_tip[None, None, :] * (uc[:, :, None] * 0.65)
    ) * fold[:, :, None]
    vein_strength = np.clip(midrib * 0.85 + veins * 0.45, 0.0, 1.0)
    rgb = rgb * (1.0 - vein_strength[:, :, None]) + col_vein[None, None, :] * vein_strength[:, :, None]

    if night:
        rim = smoothstep(-0.14, 0.0, dist_edge) * smoothstep(0.02, -0.02, dist_edge)
        rgb = np.clip(rgb + np.array([0.18, 0.48, 0.35], dtype=np.float32) * rim[:, :, None], 0.0, 1.0)

    patch = np.zeros((y1 - y0, x1 - x0, 4), dtype=np.float32)
    patch[..., :3] = np.nan_to_num(np.clip(rgb, 0.0, 1.0), nan=0.0)
    patch[..., 3] = np.nan_to_num(np.clip(alpha, 0.0, 1.0), nan=0.0)
    canvas[y0:y1, x0:x1] = alpha_over(canvas[y0:y1, x0:x1].copy(), patch)


def draw_petal(
    canvas,
    cx,
    cy,
    angle,
    length,
    width,
    col_base,
    col_mid,
    col_tip,
    shape='round',
    notch=0.0,
    ruffle=0.0,
    vein_amp=0.14,
    curl=0.0,
    rim_glow=None,
    shade=1.0,
    speckles=False,
):
    """Draw a rich botanical petal radiating from (cx, cy) along `angle`."""
    ca, sa = math.cos(angle), math.sin(angle)
    tx, ty = cx + ca * length, cy + sa * length
    pad = max(width, length * 0.35) + 22
    x0 = max(0, int(min(cx, tx) - pad))
    x1 = min(W2, int(max(cx, tx) + pad))
    y0 = max(0, int(min(cy, ty) - pad))
    y1 = min(H2, int(max(cy, ty) + pad))
    if x1 <= x0 or y1 <= y0:
        return

    dx = XX[y0:y1, x0:x1] - cx
    dy = YY[y0:y1, x0:x1] - cy
    u = (dx * ca + dy * sa) / length
    v = (-dx * sa + dy * ca) / width
    uc = np.clip(u, 0.0, 1.0)
    if curl != 0.0:
        v = v - curl * (uc ** 1.7)

    if shape == 'sakura':
        env = np.power(np.maximum(0.0, np.sin(uc * math.pi * 0.92)), 0.58) * (0.35 + 0.85 * uc)
    elif shape == 'hibiscus':
        # Broad ruffled hibiscus petal tapering cleanly near base so 5 petals read clearly
        env = np.power(uc, 0.58) * np.power(np.maximum(0.0, np.sin(uc * math.pi * 0.96)), 0.44) * 1.04
    elif shape == 'pointy':
        env = np.power(np.maximum(0.0, np.sin(uc * math.pi)), 0.65) * (1.0 - 0.18 * uc)
    elif shape == 'quill':
        env = np.power(np.maximum(0.0, np.sin(uc * math.pi)), 0.48)
    elif shape == 'cupped':
        env = np.power(np.maximum(0.0, np.sin(uc * math.pi * 0.95)), 0.55) * (0.45 + 0.65 * np.sqrt(uc))
    elif shape == 'parijat':
        env = np.power(np.maximum(0.0, np.sin(uc * math.pi * 0.96)), 0.35) * (0.55 + 0.55 * uc)
    elif shape == 'fringe':
        env = np.power(uc, 0.5) * np.power(np.maximum(0.0, np.sin(uc * math.pi * 0.96)), 0.4)
    else:
        env = np.power(np.maximum(0.0, np.sin(uc * math.pi)), 0.6)

    if ruffle > 0:
        env = env * (1.0 + ruffle * np.sin(uc * 30.0 + angle * 3.0) * smoothstep(0.5, 0.95, u))

    # Tip boundary (with optional heart/sakura notch or fringe)
    tip_u = np.ones_like(v)
    if notch > 0:
        tip_u -= notch * np.exp(-((v / 0.24) ** 2))
    if shape == 'fringe':
        tip_u -= 0.085 * (0.5 + 0.5 * np.sin(v * 26.0)) * smoothstep(0.6, 0.95, u)

    dist_side = np.abs(v) - env
    dist_tip = u - tip_u
    dist_base = -u
    dist_edge = np.maximum(dist_side, np.maximum(dist_tip * (length / width), dist_base * (length / width)))

    px_scale = 2.0 / width
    alpha = smoothstep(px_scale, -px_scale, dist_edge)

    # Smooth 3-stop color ramp base -> mid -> tip
    w1 = smoothstep(0.05, 0.48, u)
    w2 = smoothstep(0.45, 0.92, u)
    rgb = (
        col_base[None, None, :] * (1.0 - w1[:, :, None])
        + col_mid[None, None, :] * (w1 - w2)[:, :, None]
        + col_tip[None, None, :] * w2[:, :, None]
    )

    # Delicate radial veins & cup shadow
    v_norm = v / np.maximum(env, 0.12)
    veins = np.sin(v_norm * 14.0) * 0.5 + 0.5
    rgb *= (1.0 - vein_amp * 0.45) + vein_amp * veins[:, :, None] * smoothstep(0.15, 0.85, u)[:, :, None]
    cup = 0.84 + 0.20 * (1.0 - 0.5 * (v_norm ** 2)) * (0.6 + 0.4 * uc)
    rgb *= np.clip(cup, 0.68, 1.08)[:, :, None] * shade

    if speckles:
        sp = (np.sin(uc * 38.0 + angle * 5.0) * np.sin(v * 34.0) > 0.72) & (u > 0.16) & (u < 0.65) & (np.abs(v_norm) < 0.68)
        rgb = np.where(sp[:, :, None], rgb * 0.52 + col_base[None, None, :] * 0.48, rgb)

    # Bright glowing rim for night twins
    if rim_glow is not None:
        rim = smoothstep(-0.18, -0.01, dist_edge) * smoothstep(0.03, -0.01, dist_edge)
        tip_rim = smoothstep(0.68, 0.98, u) * smoothstep(-0.22, -0.01, dist_edge)
        glow_w = np.clip(rim * 0.85 + tip_rim * 0.42, 0.0, 1.0)
        rgb = rgb * (1.0 - glow_w[:, :, None] * 0.4) + rim_glow[None, None, :] * glow_w[:, :, None]

    patch = np.zeros((y1 - y0, x1 - x0, 4), dtype=np.float32)
    patch[..., :3] = np.nan_to_num(np.clip(rgb, 0.0, 1.0), nan=0.0)
    patch[..., 3] = np.nan_to_num(np.clip(alpha, 0.0, 1.0), nan=0.0)
    canvas[y0:y1, x0:x1] = alpha_over(canvas[y0:y1, x0:x1].copy(), patch)


def draw_disc(canvas, cx, cy, r, col_inner, col_outer, stipple=0.0, glow_halo=False):
    x0 = max(0, int(cx - r * 1.8 - 6))
    x1 = min(W2, int(cx + r * 1.8 + 6))
    y0 = max(0, int(cy - r * 1.8 - 6))
    y1 = min(H2, int(cy + r * 1.8 + 6))
    if x1 <= x0 or y1 <= y0:
        return

    dx = XX[y0:y1, x0:x1] - cx
    dy = YY[y0:y1, x0:x1] - cy
    d = np.sqrt(dx * dx + dy * dy)
    u = d / r
    alpha = smoothstep(r + 1.8, r - 1.8, d)
    rgb = col_inner[None, None, :] * (1.0 - np.clip(u, 0, 1)[:, :, None]) + col_outer[None, None, :] * np.clip(u, 0, 1)[:, :, None]

    if stipple > 0:
        ang = np.arctan2(dy, dx)
        pat = 0.5 + 0.5 * np.sin(d * 0.72 + ang * 13.0) * np.cos(d * 0.68 - ang * 8.0)
        rgb *= (1.0 - stipple * 0.45) + stipple * pat[:, :, None]

    if glow_halo:
        halo = np.exp(-((d / (r * 1.25)) ** 2)) * 0.75
        alpha = np.maximum(alpha, halo * 0.85)
        rgb = np.clip(rgb + col_inner[None, None, :] * halo[:, :, None] * 0.65, 0.0, 1.0)

    patch = np.zeros((y1 - y0, x1 - x0, 4), dtype=np.float32)
    patch[..., :3] = np.clip(rgb, 0.0, 1.0)
    patch[..., 3] = alpha
    canvas[y0:y1, x0:x1] = alpha_over(canvas[y0:y1, x0:x1].copy(), patch)


def draw_stamen(canvas, cx, cy, angle, length, col_fil, col_anth, anth_r=6.5, night=False):
    tx, ty = cx + math.cos(angle) * length, cy + math.sin(angle) * length
    draw_curve_stem(canvas, [(cx, cy), ((cx + tx) * 0.5, (cy + ty) * 0.5 - 4), (tx, ty)], 2.2, 1.5, col_fil * 0.85, col_fil)
    draw_disc(canvas, tx, ty, anth_r, col_anth * 1.15, col_anth * 0.82, glow_halo=night)


def night_pal():
    return dict(
        stem_d=np.array([0.14, 0.65, 0.44], dtype=np.float32),
        stem_l=np.array([0.46, 0.98, 0.72], dtype=np.float32),
        leaf_b=np.array([0.08, 0.44, 0.34], dtype=np.float32),
        leaf_t=np.array([0.24, 0.82, 0.58], dtype=np.float32),
        leaf_v=np.array([0.62, 1.00, 0.82], dtype=np.float32),
        p_base=np.array([0.25, 0.06, 0.38], dtype=np.float32),
        p_mid=np.array([0.52, 0.12, 0.62], dtype=np.float32),
        p_tip=np.array([0.82, 0.24, 0.72], dtype=np.float32),
        rim=np.array([1.00, 0.82, 0.95], dtype=np.float32),
        core_i=np.array([1.00, 0.96, 0.68], dtype=np.float32),
        core_o=np.array([1.00, 0.58, 0.26], dtype=np.float32),
    )


def day_greenery():
    return dict(
        stem_d=np.array([0.24, 0.44, 0.14], dtype=np.float32),
        stem_l=np.array([0.46, 0.68, 0.26], dtype=np.float32),
        leaf_b=np.array([0.18, 0.38, 0.12], dtype=np.float32),
        leaf_t=np.array([0.36, 0.58, 0.20], dtype=np.float32),
        leaf_v=np.array([0.56, 0.74, 0.32], dtype=np.float32),
    )


# ---------------------------------------------------------------------------
# 12 PROCEDURAL FLOWERS (Day + Night Twin)
# ---------------------------------------------------------------------------

def paint_sakura(night=False):
    c = make_layer()
    g = night_pal() if night else day_greenery()
    stem_d = np.array([0.26, 0.68, 0.48]) if night else np.array([0.34, 0.22, 0.20])
    stem_l = np.array([0.48, 0.94, 0.70]) if night else np.array([0.50, 0.35, 0.30])
    draw_curve_stem(c, [(355, 865), (368, 660), (346, 460), (360, 275)], 14, 7, stem_d, stem_l)
    draw_curve_stem(c, [(352, 535), (260, 440), (205, 360)], 8, 4.5, stem_d, stem_l)
    draw_curve_stem(c, [(354, 470), (465, 390), (520, 325)], 8, 4.5, stem_d, stem_l)

    draw_leaf(c, 366, 675, -0.55, 130, 46, g['leaf_b'], g['leaf_t'], g['leaf_v'], serration=0.06, night=night)
    draw_leaf(c, 355, 620, -2.55, 120, 42, g['leaf_b'], g['leaf_t'], g['leaf_v'], serration=0.06, night=night)
    draw_leaf(c, 455, 405, -0.35, 95, 32, g['leaf_b'], g['leaf_t'], g['leaf_v'], serration=0.05, night=night)

    if night:
        pb, pm, pt, rim = np.array([0.34, 0.08, 0.44]), np.array([0.62, 0.16, 0.66]), np.array([0.92, 0.34, 0.78]), np.array([1.0, 0.84, 0.95])
        ci, co = np.array([1.0, 0.96, 0.70]), np.array([1.0, 0.56, 0.76])
    else:
        pb, pm, pt, rim = np.array([0.88, 0.42, 0.56]), np.array([0.98, 0.76, 0.84]), np.array([1.0, 0.93, 0.96]), None
        ci, co = np.array([0.98, 0.82, 0.42]), np.array([0.86, 0.32, 0.48])

    blossoms = [(362, 265, 148, -0.2), (205, 355, 118, 0.35), (518, 325, 114, -0.5)]
    for bx, by, rad, rot in blossoms:
        for i in range(5):
            a = rot + i * (2 * math.pi / 5) - math.pi / 2
            draw_petal(c, bx, by, a, rad, rad * 0.66, pb, pm, pt, shape='sakura', notch=0.14, vein_amp=0.10, rim_glow=rim)
        for i in range(11):
            a = rot + i * (2 * math.pi / 11) + 0.12
            draw_stamen(c, bx, by, a, rad * (0.34 + 0.08 * (i % 2)), ci, co, anth_r=4.2, night=night)
        draw_disc(c, bx, by, rad * 0.14, ci, co, glow_halo=night)
    return c


def paint_hibiscus(night=False):
    c = make_layer()
    g = night_pal() if night else day_greenery()
    draw_curve_stem(c, [(355, 865), (364, 670), (356, 480), (360, 320)], 15, 9, g['stem_d'], g['stem_l'])
    draw_leaf(c, 360, 680, -0.58, 185, 76, g['leaf_b'], g['leaf_t'], g['leaf_v'], serration=0.07, night=night)
    draw_leaf(c, 358, 610, -2.50, 175, 72, g['leaf_b'], g['leaf_t'], g['leaf_v'], serration=0.07, night=night)
    draw_leaf(c, 360, 520, -0.78, 135, 56, g['leaf_b'], g['leaf_t'], g['leaf_v'], serration=0.06, night=night)

    cx, cy = 360, 295
    if night:
        pb, pm, pt, rim = np.array([0.24, 0.04, 0.36]), np.array([0.62, 0.10, 0.58]), np.array([0.92, 0.24, 0.72]), np.array([1.0, 0.80, 0.92])
        ci, co = np.array([1.0, 0.95, 0.55]), np.array([1.0, 0.42, 0.60])
    else:
        pb, pm, pt, rim = np.array([0.52, 0.06, 0.16]), np.array([0.88, 0.22, 0.36]), np.array([0.98, 0.48, 0.58]), None
        ci, co = np.array([1.0, 0.86, 0.32]), np.array([0.74, 0.08, 0.20])

    for i in range(5):
        a = -math.pi / 2 + i * (2 * math.pi / 5) + 0.15
        draw_petal(c, cx, cy, a, 245, 162, pb, pm, pt, shape='hibiscus', ruffle=0.055, vein_amp=0.18, rim_glow=rim, shade=0.92 + 0.08 * (i % 2))
    draw_disc(c, cx, cy, 42, co * 0.7, pb, glow_halo=night)
    # Prominent hibiscus staminal column
    draw_curve_stem(c, [(cx, cy), (cx + 18, cy - 65), (cx + 38, cy - 130)], 9, 4.5, co, ci)
    for k in range(10):
        t = 0.55 + 0.42 * (k / 9.0)
        sx = cx + 38 * t + (10 if k % 2 == 0 else -10)
        sy = cy - 130 * t
        draw_disc(c, sx, sy, 6.5, ci, co, glow_halo=night)
    for k in range(5):
        ang = -1.25 + (k - 2) * 0.28
        draw_disc(c, cx + 38 + math.cos(ang) * 14, cy - 130 + math.sin(ang) * 14, 7.5, np.array([0.98, 0.32, 0.45]) if not night else ci, co, glow_halo=night)
    return c


def paint_sunflower(night=False):
    c = make_layer()
    g = night_pal() if night else day_greenery()
    draw_curve_stem(c, [(360, 865), (350, 660), (364, 480), (360, 320)], 19, 13, g['stem_d'], g['stem_l'])
    draw_leaf(c, 354, 675, -0.52, 205, 96, g['leaf_b'], g['leaf_t'], g['leaf_v'], serration=0.05, night=night)
    draw_leaf(c, 356, 595, -2.62, 195, 92, g['leaf_b'], g['leaf_t'], g['leaf_v'], serration=0.05, night=night)

    cx, cy = 360, 290
    if night:
        pb1, pm1, pt1 = np.array([0.28, 0.05, 0.42]), np.array([0.62, 0.14, 0.68]), np.array([0.95, 0.42, 0.78])
        pb2, pm2, pt2 = np.array([0.36, 0.08, 0.48]), np.array([0.74, 0.22, 0.74]), np.array([1.00, 0.66, 0.80])
        rim = np.array([1.0, 0.88, 0.56])
        ci, co = np.array([1.0, 0.92, 0.46]), np.array([0.42, 0.12, 0.42])
    else:
        pb1, pm1, pt1 = np.array([0.82, 0.42, 0.04]), np.array([0.96, 0.72, 0.08]), np.array([1.00, 0.86, 0.20])
        pb2, pm2, pt2 = np.array([0.88, 0.52, 0.06]), np.array([0.99, 0.80, 0.14]), np.array([1.00, 0.92, 0.34])
        rim = None
        ci, co = np.array([0.28, 0.15, 0.07]), np.array([0.45, 0.24, 0.08])

    for ring, (N, L, W, pb, pm, pt, sh) in enumerate([
        (24, 245, 42, pb1, pm1, pt1, 0.92),
        (24, 222, 38, pb2, pm2, pt2, 1.0),
    ]):
        for i in range(N):
            a = i * (2 * math.pi / N) + ring * (math.pi / N)
            draw_petal(c, cx, cy, a, L, W, pb, pm, pt, shape='pointy', vein_amp=0.14, rim_glow=rim, shade=sh)

    draw_disc(c, cx, cy, 108, co if not night else np.array([0.36, 0.08, 0.38]), np.array([0.55, 0.68, 0.20]) if not night else rim, stipple=0.35, glow_halo=night)
    draw_disc(c, cx, cy, 94, ci, co, stipple=0.55, glow_halo=night)
    return c


def paint_dahlia(night=False):
    c = make_layer()
    g = night_pal() if night else day_greenery()
    draw_curve_stem(c, [(360, 865), (366, 670), (355, 480), (360, 310)], 16, 10, g['stem_d'], g['stem_l'])
    draw_leaf(c, 362, 670, -0.55, 175, 62, g['leaf_b'], g['leaf_t'], g['leaf_v'], serration=0.06, night=night)
    draw_leaf(c, 358, 610, -2.55, 170, 60, g['leaf_b'], g['leaf_t'], g['leaf_v'], serration=0.06, night=night)

    cx, cy = 360, 290
    if night:
        pb, pm, pt = np.array([0.22, 0.04, 0.34]), np.array([0.56, 0.12, 0.64]), np.array([0.92, 0.34, 0.78])
        rim = np.array([1.0, 0.84, 0.94])
        ci, co = np.array([1.0, 0.95, 0.58]), np.array([0.95, 0.42, 0.68])
    else:
        pb, pm, pt = np.array([0.82, 0.28, 0.34]), np.array([0.96, 0.56, 0.52]), np.array([1.00, 0.82, 0.74])
        rim = None
        ci, co = np.array([1.0, 0.84, 0.30]), np.array([0.90, 0.42, 0.32])

    rings = [(20, 240, 56, 0.88), (18, 200, 52, 0.94), (16, 158, 46, 0.98), (12, 114, 38, 1.02), (9, 72, 28, 1.05)]
    for r_idx, (N, L, W, sh) in enumerate(rings):
        for i in range(N):
            a = i * (2 * math.pi / N) + r_idx * 0.23
            draw_petal(c, cx, cy, a, L, W, pb, pm, pt, shape='quill', vein_amp=0.10, rim_glow=rim, shade=sh)
    draw_disc(c, cx, cy, 30, ci, co, stipple=0.35, glow_halo=night)
    return c


def paint_lily(night=False):
    c = make_layer()
    g = night_pal() if night else day_greenery()
    draw_curve_stem(c, [(358, 865), (350, 680), (366, 490), (360, 320)], 16, 10, g['stem_d'], g['stem_l'])
    draw_leaf(c, 355, 700, -0.45, 210, 44, g['leaf_b'], g['leaf_t'], g['leaf_v'], night=night)
    draw_leaf(c, 356, 635, -2.65, 205, 42, g['leaf_b'], g['leaf_t'], g['leaf_v'], night=night)
    draw_leaf(c, 362, 540, -0.82, 150, 34, g['leaf_b'], g['leaf_t'], g['leaf_v'], night=night)

    cx, cy = 360, 300
    if night:
        pb, pm, pt, rim = np.array([0.26, 0.05, 0.40]), np.array([0.62, 0.16, 0.68]), np.array([0.96, 0.48, 0.86]), np.array([1.0, 0.88, 0.98])
        ci, co = np.array([1.0, 0.94, 0.56]), np.array([0.96, 0.48, 0.22])
    else:
        pb, pm, pt, rim = np.array([0.82, 0.34, 0.52]), np.array([0.98, 0.78, 0.86]), np.array([1.00, 0.97, 0.98]), None
        ci, co = np.array([0.74, 0.84, 0.42]), np.array([0.88, 0.38, 0.10])

    # 3 outer sepals, 3 inner petals
    for ring, (N, L, W, sh) in enumerate([(3, 255, 86, 0.94), (3, 245, 96, 1.0)]):
        for i in range(N):
            a = -math.pi / 2 + i * (2 * math.pi / 3) + ring * (math.pi / 3)
            draw_petal(c, cx, cy, a, L, W, pb, pm, pt, shape='pointy', ruffle=0.04, vein_amp=0.16, rim_glow=rim, shade=sh, speckles=(not night))
    for i in range(6):
        a = -math.pi / 2 + i * (math.pi / 3) + 0.15
        draw_stamen(c, cx, cy, a, 128, ci, co, anth_r=8.5, night=night)
    draw_disc(c, cx, cy, 22, ci * 1.1, co if night else np.array([0.52, 0.70, 0.24]), glow_halo=night)
    return c


def paint_camellia(night=False):
    c = make_layer()
    g = night_pal() if night else day_greenery()
    draw_curve_stem(c, [(360, 865), (354, 670), (364, 490), (360, 310)], 16, 10, g['stem_d'], g['stem_l'])
    draw_leaf(c, 356, 650, -0.52, 185, 74, g['leaf_b'], g['leaf_t'], g['leaf_v'], serration=0.04, night=night)
    draw_leaf(c, 360, 585, -2.55, 180, 70, g['leaf_b'], g['leaf_t'], g['leaf_v'], serration=0.04, night=night)

    cx, cy = 360, 290
    if night:
        pb, pm, pt = np.array([0.22, 0.04, 0.34]), np.array([0.55, 0.12, 0.62]), np.array([0.90, 0.30, 0.76])
        rim = np.array([1.0, 0.84, 0.94])
        ci, co = np.array([1.0, 0.94, 0.56]), np.array([0.95, 0.52, 0.28])
    else:
        pb, pm, pt = np.array([0.82, 0.28, 0.44]), np.array([0.96, 0.62, 0.74]), np.array([0.99, 0.84, 0.90])
        rim = None
        ci, co = np.array([0.98, 0.84, 0.32]), np.array([0.86, 0.56, 0.14])

    # Formal geometric spiraling tiers
    tiers = [(8, 230, 128, 0.90), (8, 195, 114, 0.95), (7, 155, 96, 1.00), (6, 112, 74, 1.04), (5, 70, 52, 1.07)]
    for t_idx, (N, L, W, sh) in enumerate(tiers):
        for i in range(N):
            a = i * (2 * math.pi / N) + t_idx * 0.42
            draw_petal(c, cx, cy, a, L, W, pb, pm, pt, shape='cupped', notch=0.03, vein_amp=0.08, rim_glow=rim, shade=sh)
    draw_disc(c, cx, cy, 28, ci, co, stipple=0.35, glow_halo=night)
    return c


def paint_carnation(night=False):
    c = make_layer()
    g = night_pal() if night else day_greenery()
    draw_curve_stem(c, [(360, 865), (364, 650), (354, 480), (360, 320)], 13, 9, g['stem_d'], g['stem_l'])
    draw_leaf(c, 360, 680, -0.78, 165, 22, g['leaf_b'], g['leaf_t'], g['leaf_v'], night=night)
    draw_leaf(c, 360, 640, -2.35, 165, 22, g['leaf_b'], g['leaf_t'], g['leaf_v'], night=night)
    draw_leaf(c, 358, 520, -0.95, 120, 18, g['leaf_b'], g['leaf_t'], g['leaf_v'], night=night)
    # Green calyx cup
    draw_disc(c, 360, 375, 44, g['leaf_t'], g['leaf_b'], glow_halo=night)

    cx, cy = 360, 275
    if night:
        pb, pm, pt = np.array([0.24, 0.04, 0.36]), np.array([0.58, 0.12, 0.64]), np.array([0.94, 0.36, 0.80])
        rim = np.array([1.0, 0.86, 0.96])
        ci, co = np.array([1.0, 0.94, 0.62]), np.array([0.95, 0.40, 0.72])
    else:
        pb, pm, pt = np.array([0.78, 0.18, 0.34]), np.array([0.95, 0.46, 0.60]), np.array([1.00, 0.78, 0.84])
        rim = None
        ci, co = np.array([0.98, 0.72, 0.78]), np.array([0.78, 0.20, 0.36])

    tiers = [(11, 215, 118, 0.90), (10, 180, 102, 0.95), (9, 140, 86, 1.00), (7, 98, 66, 1.04), (5, 58, 44, 1.08)]
    for t_idx, (N, L, W, sh) in enumerate(tiers):
        for i in range(N):
            a = i * (2 * math.pi / N) + t_idx * 0.37
            draw_petal(c, cx, cy, a, L, W, pb, pm, pt, shape='fringe', ruffle=0.07, vein_amp=0.14, rim_glow=rim, shade=sh)
    if night:
        draw_disc(c, cx, cy, 24, ci, co, glow_halo=True)
    return c


def paint_chrysanthemum(night=False):
    c = make_layer()
    g = night_pal() if night else day_greenery()
    draw_curve_stem(c, [(360, 865), (355, 670), (363, 490), (360, 315)], 16, 10, g['stem_d'], g['stem_l'])
    draw_leaf(c, 358, 675, -0.55, 175, 64, g['leaf_b'], g['leaf_t'], g['leaf_v'], serration=0.10, night=night)
    draw_leaf(c, 358, 595, -2.55, 170, 62, g['leaf_b'], g['leaf_t'], g['leaf_v'], serration=0.10, night=night)

    cx, cy = 360, 290
    if night:
        pb, pm, pt = np.array([0.22, 0.04, 0.38]), np.array([0.52, 0.14, 0.68]), np.array([0.88, 0.42, 0.88])
        rim = np.array([1.0, 0.86, 0.98])
        ci, co = np.array([1.0, 0.95, 0.56]), np.array([0.92, 0.44, 0.78])
    else:
        pb, pm, pt = np.array([0.64, 0.36, 0.72]), np.array([0.84, 0.62, 0.88]), np.array([0.97, 0.88, 0.98])
        rim = None
        ci, co = np.array([0.98, 0.84, 0.34]), np.array([0.74, 0.44, 0.76])

    tiers = [(26, 240, 34, 0.88), (24, 205, 32, 0.93), (22, 168, 30, 0.97), (18, 130, 26, 1.01), (14, 92, 22, 1.05), (10, 56, 18, 1.08)]
    for t_idx, (N, L, W, sh) in enumerate(tiers):
        for i in range(N):
            a = i * (2 * math.pi / N) + t_idx * 0.21
            draw_petal(c, cx, cy, a, L, W, pb, pm, pt, shape='quill', curl=0.14 * (1 if i % 2 == 0 else -1), vein_amp=0.08, rim_glow=rim, shade=sh)
    draw_disc(c, cx, cy, 26, ci, co, stipple=0.35, glow_halo=night)
    return c


def paint_parijat(night=False):
    c = make_layer()
    g = night_pal() if night else day_greenery()
    draw_curve_stem(c, [(360, 865), (368, 670), (350, 485), (360, 320)], 13, 8, g['stem_d'], g['stem_l'])
    draw_curve_stem(c, [(352, 505), (265, 425), (225, 375)], 7, 4.5, g['stem_d'], g['stem_l'])
    draw_curve_stem(c, [(356, 465), (460, 400), (495, 355)], 7, 4.5, g['stem_d'], g['stem_l'])

    draw_leaf(c, 364, 675, -0.58, 165, 64, g['leaf_b'], g['leaf_t'], g['leaf_v'], night=night)
    draw_leaf(c, 356, 610, -2.52, 155, 60, g['leaf_b'], g['leaf_t'], g['leaf_v'], night=night)

    if night:
        pb, pm, pt, rim = np.array([0.36, 0.10, 0.48]), np.array([0.66, 0.22, 0.72]), np.array([0.96, 0.56, 0.88]), np.array([1.0, 0.90, 0.98])
        ci, co = np.array([1.0, 0.92, 0.44]), np.array([1.0, 0.42, 0.12])
    else:
        pb, pm, pt, rim = np.array([0.94, 0.52, 0.28]), np.array([0.98, 0.96, 0.94]), np.array([1.0, 0.99, 0.98]), None
        ci, co = np.array([0.98, 0.42, 0.10]), np.array([0.84, 0.24, 0.04])

    for bx, by, rad, rot in [(360, 260, 168, 0.1), (222, 370, 120, -0.3), (496, 350, 115, 0.4)]:
        for i in range(6):
            a = rot + i * (2 * math.pi / 6) - math.pi / 2
            draw_petal(c, bx, by, a, rad, rad * 0.44, pb, pm, pt, shape='parijat', curl=0.22, notch=0.06, vein_amp=0.08, rim_glow=rim)
        # Signature vibrant orange-coral tubular center of Parijat
        draw_disc(c, bx, by, rad * 0.22, ci, co, glow_halo=True if night else False)
        draw_disc(c, bx, by, rad * 0.09, np.array([1.0, 0.96, 0.72]), ci, glow_halo=night)
    return c


def paint_orchid(night=False):
    c = make_layer()
    g = night_pal() if night else day_greenery()
    draw_curve_stem(c, [(355, 865), (344, 670), (366, 480), (355, 290)], 14, 8, g['stem_d'], g['stem_l'])
    draw_leaf(c, 352, 725, -0.45, 200, 74, g['leaf_b'], g['leaf_t'], g['leaf_v'], night=night)
    draw_leaf(c, 352, 710, -2.68, 195, 72, g['leaf_b'], g['leaf_t'], g['leaf_v'], night=night)

    if night:
        pb, pm, pt, rim = np.array([0.24, 0.04, 0.38]), np.array([0.56, 0.16, 0.68]), np.array([0.92, 0.48, 0.88]), np.array([1.0, 0.86, 0.96])
        lb, lm, lt = np.array([0.42, 0.06, 0.46]), np.array([0.92, 0.22, 0.68]), np.array([1.00, 0.66, 0.86])
        ci, co = np.array([1.0, 0.94, 0.50]), np.array([1.0, 0.36, 0.62])
    else:
        pb, pm, pt, rim = np.array([0.78, 0.44, 0.76]), np.array([0.94, 0.78, 0.94]), np.array([0.99, 0.95, 0.99]), None
        lb, lm, lt = np.array([0.58, 0.08, 0.38]), np.array([0.88, 0.22, 0.58]), np.array([0.98, 0.58, 0.78])
        ci, co = np.array([1.0, 0.84, 0.28]), np.array([0.74, 0.12, 0.44])

    for bx, by, sc in [(362, 235, 1.0), (265, 365, 0.82)]:
        # 3 sepals (top + lower two)
        for a in [-math.pi / 2, math.pi * 0.68, math.pi * 0.32]:
            draw_petal(c, bx, by, a, 165 * sc, 74 * sc, pb, pm, pt, shape='pointy', vein_amp=0.10, rim_glow=rim, shade=0.94)
        # 2 broad moth wings
        for a in [-0.18, math.pi + 0.18]:
            draw_petal(c, bx, by, a, 175 * sc, 128 * sc, pb, pm, pt, shape='cupped', vein_amp=0.12, rim_glow=rim, shade=1.02)
        # Ornate orchid lip
        draw_petal(c, bx, by + 6 * sc, math.pi / 2, 96 * sc, 72 * sc, lb, lm, lt, shape='sakura', notch=0.12, rim_glow=rim)
        draw_disc(c, bx, by, 22 * sc, ci, co, glow_halo=night)
    return c


def paint_rajnigandha(night=False):
    """Spike of fragrant white tuberose blossoms along a tall upright raceme."""
    c = make_layer()
    g = night_pal() if night else day_greenery()
    draw_curve_stem(c, [(360, 865), (356, 650), (364, 410), (358, 120)], 15, 6.5, g['stem_d'], g['stem_l'])
    draw_leaf(c, 358, 795, -0.82, 240, 26, g['leaf_b'], g['leaf_t'], g['leaf_v'], night=night)
    draw_leaf(c, 358, 790, -2.32, 240, 26, g['leaf_b'], g['leaf_t'], g['leaf_v'], night=night)
    draw_leaf(c, 358, 725, -1.08, 195, 22, g['leaf_b'], g['leaf_t'], g['leaf_v'], night=night)
    draw_leaf(c, 358, 720, -2.06, 195, 22, g['leaf_b'], g['leaf_t'], g['leaf_v'], night=night)

    if night:
        pb, pm, pt, rim = np.array([0.34, 0.10, 0.48]), np.array([0.66, 0.22, 0.74]), np.array([0.96, 0.56, 0.90]), np.array([1.0, 0.92, 0.98])
        ci, co = np.array([1.0, 0.96, 0.62]), np.array([0.95, 0.50, 0.80])
    else:
        pb, pm, pt, rim = np.array([0.78, 0.86, 0.72]), np.array([0.97, 0.96, 0.93]), np.array([1.0, 0.99, 0.98]), None
        ci, co = np.array([0.98, 0.88, 0.42]), np.array([0.84, 0.88, 0.66])

    # Staggered star blossoms ascending the spike + buds near top
    florets = [
        (308, 520, 74, -0.45), (414, 480, 72, 0.45),
        (312, 410, 68, -0.35), (410, 372, 66, 0.38),
        (318, 308, 60, -0.28), (402, 272, 58, 0.30),
        (332, 212, 48, -0.20), (384, 178, 44, 0.22),
    ]
    for fx, fy, rad, ang_off in florets:
        # short pedicel
        draw_curve_stem(c, [(360, fy + 24), (fx, fy)], 4.5, 3.0, g['stem_d'], g['stem_l'])
        for i in range(6):
            a = ang_off + i * (math.pi / 3)
            draw_petal(c, fx, fy, a, rad, rad * 0.40, pb, pm, pt, shape='pointy', vein_amp=0.06, rim_glow=rim)
        draw_disc(c, fx, fy, rad * 0.16, ci, co, glow_halo=night)

    # Top buds
    for fx, fy, r in [(342, 134, 14), (372, 114, 12), (358, 86, 10)]:
        draw_petal(c, fx, fy + 16, -math.pi / 2, r * 2.6, r * 1.1, g['leaf_t'], pt, np.array([1.0, 0.78, 0.84]) if not night else rim, shape='pointy', rim_glow=rim)
    return c


def paint_babys_breath(night=False):
    """Airy cloud of branching fine stems and dozens of tiny snow-white blossoms."""
    c = make_layer()
    g = night_pal() if night else day_greenery()
    draw_curve_stem(c, [(360, 865), (358, 660), (360, 500)], 11, 6, g['stem_d'], g['stem_l'])
    branches = [
        [(358, 560), (275, 450), (205, 340)],
        [(358, 540), (315, 405), (275, 250)],
        [(360, 515), (362, 360), (358, 195)],
        [(360, 535), (412, 400), (455, 245)],
        [(360, 560), (455, 455), (525, 340)],
        [(275, 450), (200, 415), (145, 390)],
        [(455, 455), (525, 410), (575, 385)],
        [(315, 405), (235, 320), (190, 265)],
        [(412, 400), (495, 315), (535, 265)],
    ]
    for br in branches:
        draw_curve_stem(c, br, 4.5, 2.2, g['stem_d'], g['stem_l'])

    if night:
        pb, pm, pt, rim = np.array([0.38, 0.12, 0.52]), np.array([0.74, 0.30, 0.78]), np.array([0.98, 0.68, 0.94]), np.array([1.0, 0.94, 1.0])
        ci, co = np.array([1.0, 0.96, 0.66]), np.array([1.0, 0.60, 0.86])
    else:
        pb, pm, pt, rim = np.array([0.88, 0.92, 0.88]), np.array([0.98, 0.98, 0.98]), np.array([1.0, 1.0, 1.0]), None
        ci, co = np.array([0.98, 0.90, 0.45]), np.array([0.88, 0.86, 0.76])

    rng = np.random.default_rng(108)
    spots = [
        (205, 340), (145, 390), (190, 265), (275, 250), (358, 195), (455, 245), (535, 265), (525, 340), (575, 385),
        (250, 385), (295, 325), (345, 285), (405, 310), (465, 365), (315, 215), (410, 210), (240, 295), (490, 295),
        (170, 330), (545, 325), (360, 355), (290, 445), (435, 440), (360, 245), (320, 360), (405, 360), (235, 440), (490, 435),
    ]
    for bx, by in spots:
        for _ in range(2):
            fx = bx + rng.uniform(-24, 24)
            fy = by + rng.uniform(-24, 24)
            rad = rng.uniform(22, 34)
            rot = rng.uniform(0, 2 * math.pi)
            for i in range(5):
                draw_petal(c, fx, fy, rot + i * (2 * math.pi / 5), rad, rad * 0.58, pb, pm, pt, shape='sakura', notch=0.08, vein_amp=0.04, rim_glow=rim)
            draw_disc(c, fx, fy, rad * 0.22, ci, co, glow_halo=night)
    return c


PROCEDURAL_SPECS = [
    ('sakura', paint_sakura),
    ('hibiscus', paint_hibiscus),
    ('sunflower', paint_sunflower),
    ('dahlia', paint_dahlia),
    ('lily', paint_lily),
    ('camellia', paint_camellia),
    ('carnation', paint_carnation),
    ('chrysanthemum', paint_chrysanthemum),
    ('parijat', paint_parijat),
    ('orchid', paint_orchid),
    ('rajnigandha', paint_rajnigandha),
    ('babys_breath', paint_babys_breath),
]


# ---------------------------------------------------------------------------
# RELATIVE HUE-SHIFTING FOR EXISTING PHOTO FLOWERS
# ---------------------------------------------------------------------------

def rgb_to_hsv_vec(rgb):
    """Vectorized RGB [0..1] (..., 3) -> HSV [0..1] (..., 3)."""
    r, g, b = rgb[..., 0], rgb[..., 1], rgb[..., 2]
    maxc = np.maximum(np.maximum(r, g), b)
    minc = np.minimum(np.minimum(r, g), b)
    v = maxc
    delta = maxc - minc
    s = np.where(maxc > 1e-6, delta / (maxc + 1e-8), 0.0)
    h = np.zeros_like(v)
    nz = delta > 1e-6
    rc = np.where(nz, (maxc - r) / (delta + 1e-8), 0.0)
    gc = np.where(nz, (maxc - g) / (delta + 1e-8), 0.0)
    bc = np.where(nz, (maxc - b) / (delta + 1e-8), 0.0)
    h = np.where(r == maxc, bc - gc, np.where(g == maxc, 2.0 + rc - bc, 4.0 + gc - rc))
    h = np.where(nz, (h / 6.0) % 1.0, 0.0)
    return np.stack([h, s, v], axis=-1)


def hsv_to_rgb_vec(hsv):
    """Vectorized HSV [0..1] (..., 3) -> RGB [0..1] (..., 3)."""
    h, s, v = hsv[..., 0], hsv[..., 1], hsv[..., 2]
    i = np.floor(h * 6.0).astype(np.int32)
    f = (h * 6.0) - i
    p = v * (1.0 - s)
    q = v * (1.0 - s * f)
    t = v * (1.0 - s * (1.0 - f))
    i_mod = i % 6
    r = np.choose(i_mod, [v, q, p, p, t, v])
    g = np.choose(i_mod, [t, v, v, q, p, p])
    b = np.choose(i_mod, [p, p, t, v, v, q])
    return np.stack([r, g, b], axis=-1)


def relative_hue_shift_variant(crop_img, hue_delta, sat_scale, val_pow, is_night=False, is_white_peony=False):
    """
    Apply a RELATIVE hue shift (+ saturation & luminance tuning) ONLY to flower petals,
    leaving green stems & leaves intact and never collapsing red around hue=0.
    """
    arr = np.asarray(crop_img, dtype=np.float32) / 255.0
    rgb = arr[..., :3]
    alpha = arr[..., 3]
    hsv = rgb_to_hsv_vec(rgb)
    h, s, v = hsv[..., 0], hsv[..., 1], hsv[..., 2]

    # Identify green foliage/stem hues (~0.17..0.48) so stems stay natural green
    is_leaf = ((h > 0.165) & (h < 0.48) & (s > 0.16))
    # Also preserve warm golden/orange stamens on white_peony day
    is_golden_core = is_white_peony & (~is_night) & (h > 0.045) & (h < 0.165) & (s > 0.48) & (v > 0.55)
    # Preserve golden glowing core in rose night twin slightly while shifting petal body
    petal_mask = (alpha > 0.04) & (~is_leaf) & (~is_golden_core)

    # Relative hue shift (modulo 1.0, never assigning an absolute hue!)
    h_new = np.where(petal_mask, (h + hue_delta) % 1.0, h)
    if is_white_peony:
        s_new = np.where(petal_mask, s * sat_scale, s)
        v_new = np.where(petal_mask, 1.0 - (1.0 - v) * val_pow, v)
    else:
        s_new = np.where(petal_mask, np.clip(s * sat_scale, 0.0, 1.0), s)
        v_new = np.where(petal_mask, np.clip(np.power(np.maximum(v, 1e-4), val_pow), 0.0, 1.0), v)

    # Smooth transition near leaf boundaries using soft mask
    rgb_shifted = hsv_to_rgb_vec(np.stack([h_new, s_new, v_new], axis=-1))
    out = np.dstack([np.clip(rgb_shifted, 0.0, 1.0), alpha])
    pil_out = Image.fromarray((out * 255.0 + 0.5).astype(np.uint8), 'RGBA')

    # Fit inside 360x440 preserving aspect ratio
    cw, ch = pil_out.size
    scale = min(W1 / cw, H1 / ch)
    nw, nh = max(1, int(round(cw * scale))), max(1, int(round(ch * scale)))
    resized = pil_out.resize((nw, nh), Image.Resampling.LANCZOS)
    canvas = Image.new('RGBA', (W1, H1), (0, 0, 0, 0))
    canvas.paste(resized, ((W1 - nw) // 2, H1 - nh))
    return canvas


def main():
    orig_img = Image.open(ORIG_ATLAS_PATH).convert('RGBA')
    orig_w, orig_h = orig_img.size
    assert orig_w == 3072 and orig_h == 1536, f'Unexpected original atlas size: {orig_img.size}'
    orig_json = json.load(open(ORIG_JSON_PATH, 'r'))

    def crop_orig(name, mode):
        r = orig_json[name][mode]
        box = (
            int(round(r['u0'] * orig_w)),
            int(round(r['v0'] * orig_h)),
            int(round(r['u1'] * orig_w)),
            int(round(r['v1'] * orig_h)),
        )
        return orig_img.crop(box)

    pairs = []  # [(name, day_360x440, night_360x440)]

    # 1. Procedural flowers (rendered at 2x 720x880 -> downscaled to 360x440)
    for name, fn in PROCEDURAL_SPECS:
        print(f'Painting {name} (day & night)...', flush=True)
        d_arr = fn(night=False)
        n_arr = fn(night=True)
        d_im = Image.fromarray((np.clip(d_arr, 0, 1) * 255 + 0.5).astype(np.uint8), 'RGBA').resize((W1, H1), Image.Resampling.LANCZOS)
        n_im = Image.fromarray((np.clip(n_arr, 0, 1) * 255 + 0.5).astype(np.uint8), 'RGBA').resize((W1, H1), Image.Resampling.LANCZOS)
        pairs.append((name, d_im, n_im))

    # 2. Hue-shifted variants of photo flowers (relative hue shift)
    print('Generating pink_rose, blush_rose, white_peony variants...', flush=True)
    rose_d, rose_n = crop_orig('rose', 'day'), crop_orig('rose', 'night')
    peony_d, peony_n = crop_orig('peony', 'day'), crop_orig('peony', 'night')

    # pink_rose: relative hue shift toward cool rose-pink (-0.075), softer sat, brighter petals
    pairs.append((
        'pink_rose',
        relative_hue_shift_variant(rose_d, hue_delta=-0.075, sat_scale=0.58, val_pow=0.58, is_night=False),
        relative_hue_shift_variant(rose_n, hue_delta=-0.075, sat_scale=0.76, val_pow=0.82, is_night=True),
    ))
    # blush_rose: relative hue shift toward warm soft blush (-0.045), delicate pastel sat, luminous value
    pairs.append((
        'blush_rose',
        relative_hue_shift_variant(rose_d, hue_delta=-0.045, sat_scale=0.32, val_pow=0.45, is_night=False),
        relative_hue_shift_variant(rose_n, hue_delta=-0.045, sat_scale=0.54, val_pow=0.72, is_night=True),
    ))
    # white_peony: relative hue shift (+0.05) + strongly lowered petal saturation -> creamy white
    pairs.append((
        'white_peony',
        relative_hue_shift_variant(peony_d, hue_delta=0.05, sat_scale=0.18, val_pow=0.48, is_night=False, is_white_peony=True),
        relative_hue_shift_variant(peony_n, hue_delta=0.05, sat_scale=0.38, val_pow=0.98, is_night=True, is_white_peony=False),
    ))

    # 3. Combine into bloom-atlas.webp (4 flower types per row underneath 3072x1536)
    ROWS = math.ceil(len(pairs) / 4)
    CELL_W = 384            # 8 sprites per row * 384 = 3072
    ROW_H = 460             # 440 sprite height + 20 padding
    NEW_H = orig_h + ROWS * ROW_H
    atlas = Image.new('RGBA', (orig_w, NEW_H), (0, 0, 0, 0))
    atlas.paste(orig_img, (0, 0))

    # Rescale original v0, v1 for taller atlas
    v_scale = orig_h / float(NEW_H)
    out_json = {}
    for k, entry in orig_json.items():
        out_json[k] = {
            'day': {
                'u0': entry['day']['u0'],
                'v0': entry['day']['v0'] * v_scale,
                'u1': entry['day']['u1'],
                'v1': entry['day']['v1'] * v_scale,
            },
            'night': {
                'u0': entry['night']['u0'],
                'v0': entry['night']['v0'] * v_scale,
                'u1': entry['night']['u1'],
                'v1': entry['night']['v1'] * v_scale,
            },
            'aspect': entry['aspect'],
        }

    # Place new rows (4 flower types per row, day and night side by side)
    pad_x = (CELL_W - W1) // 2  # 12px
    pad_y = (ROW_H - H1) // 2   # 10px
    for idx, (name, d_im, n_im) in enumerate(pairs):
        row = idx // 4
        col_pair = idx % 4
        dy_top = orig_h + row * ROW_H + pad_y
        dx_day = col_pair * 2 * CELL_W + pad_x
        dx_night = (col_pair * 2 + 1) * CELL_W + pad_x

        atlas.paste(d_im, (dx_day, dy_top), d_im)
        atlas.paste(n_im, (dx_night, dy_top), n_im)

        # Union tight bounding box of day & night sprites for accurate aspect & pixel-aligned blend
        bd = d_im.getbbox() or (0, 0, W1, H1)
        bn = n_im.getbbox() or (0, 0, W1, H1)
        bx0 = min(bd[0], bn[0])
        by0 = min(bd[1], bn[1])
        bx1 = max(bd[2], bn[2])
        by1 = max(bd[3], bn[3])
        bw, bh = bx1 - bx0, by1 - by0

        out_json[name] = {
            'day': {
                'u0': (dx_day + bx0) / orig_w,
                'v0': (dy_top + by0) / NEW_H,
                'u1': (dx_day + bx1) / orig_w,
                'v1': (dy_top + by1) / NEW_H,
            },
            'night': {
                'u0': (dx_night + bx0) / orig_w,
                'v0': (dy_top + by0) / NEW_H,
                'u1': (dx_night + bx1) / orig_w,
                'v1': (dy_top + by1) / NEW_H,
            },
            'aspect': round(bw / bh, 4),
        }

    atlas.save(OUT_ATLAS_PATH, 'WEBP', quality=90, method=6)
    with open(OUT_JSON_PATH, 'w') as f:
        json.dump(out_json, f, indent=1)

    # Also save a contact sheet of just the 15 new flower rows on dark/checker split for inspection
    new_rows_im = atlas.crop((0, orig_h, orig_w, NEW_H))
    # Composite onto dark slate-navy background so both day pastels & night glows are clearly readable
    bg = Image.new('RGBA', new_rows_im.size, (18, 22, 32, 255))
    preview = Image.alpha_composite(bg, new_rows_im).resize((1536, int(new_rows_im.height * 0.5)), Image.Resampling.LANCZOS)
    preview.save(PREVIEW_PATH)
    print(f'Saved {OUT_ATLAS_PATH} ({orig_w}x{NEW_H}) and {OUT_JSON_PATH} with {len(out_json)} flower entries.')


if __name__ == '__main__':
    main()
