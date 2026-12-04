import React, { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';

interface HeartExplosionProps {
  isActive: boolean;
  triggerKey?: number;
  onComplete?: () => void;
  durationMs?: number;
}

interface HeartParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  targetVy: number;
  size: number;
  rotation: number;
  vRot: number;
  color: string;
  alpha: number;
  maxAlpha: number;
  age: number;
  maxLife: number;
  swayPhase: number;
  swaySpeed: number;
  swayAmp: number;
  type: 'heart' | 'sparkle';
  bloomScale: number;
}

const HEART_COLORS = [
  '#FF4D6D', // Radiant Deep Rose
  '#FF758F', // Soft Blossom Pink
  '#FF85A1', // Sweet Rose Pink
  '#F72585', // Vibrant Magenta Rose
  '#C9184A', // Crimson Rose
  '#FFB3C6', // Baby Blush
  '#FFAFCC', // Cotton Candy Rose
  '#E05780', // Coral Rose
  '#A64D68', // Website Signature Deep Rose
  '#FFD166', // Starlight Gold Accent
];

const SPARKLE_COLORS = [
  '#FFD166', // Starlight Gold
  '#FFF2B2', // Warm Champagne
  '#FFFFFF', // Pure White Glow
  '#FFB3C6', // Soft Baby Pink
  '#FF85A1', // Rose Sparkle
];

// SVG path for standard crisp heart scaled from (12, 12)
const HEART_PATH_STRING =
  'M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z';

export const HeartExplosion: React.FC<HeartExplosionProps> = ({
  isActive,
  triggerKey = 0,
  onComplete,
  durationMs = 7500,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const animFrameRef = useRef<number | null>(null);
  const particlesRef = useRef<HeartParticle[]>([]);
  const isRunningRef = useRef<boolean>(false);
  const startTimeRef = useRef<number>(0);
  const timeoutsRef = useRef<ReturnType<typeof setTimeout>[]>([]);
  const heartPathRef = useRef<Path2D | null>(null);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  // Initialize Path2D once
  useEffect(() => {
    try {
      if (typeof Path2D !== 'undefined') {
        heartPathRef.current = new Path2D(HEART_PATH_STRING);
      }
    } catch {
      heartPathRef.current = null;
    }
  }, []);

  const spawnWave = (
    count: number,
    intensity: 'high' | 'medium' | 'gentle',
    originSpread: 'all' | 'center' | 'sides'
  ) => {
    if (typeof window === 'undefined') return;
    const width = window.innerWidth;
    const height = window.innerHeight;

    const newParticles: HeartParticle[] = [];

    for (let i = 0; i < count; i++) {
      // Determine X spawn origin based on spread mode
      let x = 0;
      if (originSpread === 'center') {
        x = width * 0.5 + (Math.random() - 0.5) * (width * 0.45);
      } else if (originSpread === 'sides') {
        x = Math.random() < 0.5
          ? Math.random() * (width * 0.35)
          : width * 0.65 + Math.random() * (width * 0.35);
      } else {
        x = width * 0.05 + Math.random() * (width * 0.9);
      }

      // Start just at or slightly below the bottom edge of the screen
      const y = height + Math.random() * 25 + 5;

      // Small floating heart sizes: 9px to 19px
      const isSparkle = Math.random() < 0.28;
      const size = isSparkle
        ? Math.random() * 6 + 6 // 6px to 12px sparkles
        : Math.random() * 10 + 9; // 9px to 19px small hearts

      // Initial upward burst speed based on intensity
      let vy = 0;
      let targetVy = 0;
      if (intensity === 'high') {
        vy = -(Math.random() * 4.5 + 5.5); // Fast upward launch
        targetVy = -(Math.random() * 1.6 + 1.4); // Settle into gentle upwards drift
      } else if (intensity === 'medium') {
        vy = -(Math.random() * 3.5 + 4.0);
        targetVy = -(Math.random() * 1.5 + 1.2);
      } else {
        vy = -(Math.random() * 2.5 + 2.8);
        targetVy = -(Math.random() * 1.3 + 1.0);
      }

      // Horizontal spread velocity
      const centerDist = (x - width * 0.5) / (width * 0.5);
      const vx = centerDist * (Math.random() * 1.8 + 0.5) + (Math.random() - 0.5) * 1.6;

      const color = isSparkle
        ? SPARKLE_COLORS[Math.floor(Math.random() * SPARKLE_COLORS.length)]
        : HEART_COLORS[Math.floor(Math.random() * HEART_COLORS.length)];

      const maxAlpha = isSparkle ? Math.random() * 0.35 + 0.65 : Math.random() * 0.3 + 0.7;
      const maxLife = Math.random() * 120 + 220; // 3.6s to 5.6s life

      newParticles.push({
        x,
        y,
        vx,
        vy,
        targetVy,
        size,
        rotation: (Math.random() - 0.5) * 0.6,
        vRot: (Math.random() - 0.5) * 0.035,
        color,
        alpha: 0,
        maxAlpha,
        age: 0,
        maxLife,
        swayPhase: Math.random() * Math.PI * 2,
        swaySpeed: Math.random() * 0.04 + 0.025,
        swayAmp: Math.random() * 1.6 + 0.8,
        type: isSparkle ? 'sparkle' : 'heart',
        bloomScale: 0.2,
      });
    }

    particlesRef.current.push(...newParticles);
  };

  useEffect(() => {
    if (!isActive) {
      if (animFrameRef.current) {
        cancelAnimationFrame(animFrameRef.current);
        animFrameRef.current = null;
      }
      timeoutsRef.current.forEach(clearTimeout);
      timeoutsRef.current = [];
      particlesRef.current = [];
      isRunningRef.current = false;
      return;
    }

    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return;

    // Handle high-DPI displays (retina / mobile screens)
    const updateCanvasSize = () => {
      const dpr = window.devicePixelRatio || 1;
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      canvas.style.width = `${window.innerWidth}px`;
      canvas.style.height = `${window.innerHeight}px`;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.scale(dpr, dpr);
    };

    updateCanvasSize();
    window.addEventListener('resize', updateCanvasSize);

    // Mobile optimization: scale particle count comfortably
    const isMobile =
      typeof window !== 'undefined' &&
      (window.innerWidth < 768 ||
        (navigator.maxTouchPoints > 0 && Math.min(window.screen.width, window.screen.height) < 768));

    const wave1Count = isMobile ? 36 : 56;
    const wave2Count = isMobile ? 28 : 46;
    const wave3Count = isMobile ? 22 : 36;
    const wave4Count = isMobile ? 18 : 28;

    particlesRef.current = [];
    startTimeRef.current = performance.now();
    isRunningRef.current = true;

    // Surge 1: Immediate Explosive Eruption from the bottom
    spawnWave(wave1Count, 'high', 'center');

    // Surge 2: Expansion Wave from the sides and center (+280ms)
    timeoutsRef.current.push(
      setTimeout(() => {
        if (isRunningRef.current) {
          spawnWave(wave2Count, 'high', 'all');
        }
      }, 280)
    );

    // Surge 3: Secondary Romantic Ripple (+750ms)
    timeoutsRef.current.push(
      setTimeout(() => {
        if (isRunningRef.current) {
          spawnWave(wave3Count, 'medium', 'sides');
        }
      }, 750)
    );

    // Surge 4: Gentle Lingering Hearts (+1400ms)
    timeoutsRef.current.push(
      setTimeout(() => {
        if (isRunningRef.current) {
          spawnWave(wave4Count, 'gentle', 'all');
        }
      }, 1400)
    );

    // Complete timeout after durationMs
    timeoutsRef.current.push(
      setTimeout(() => {
        if (onCompleteRef.current) onCompleteRef.current();
      }, durationMs)
    );

    // Main 60fps/120fps Animation Loop
    const renderLoop = () => {
      if (!canvas || !ctx) return;
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

      const particles = particlesRef.current;
      const alive: HeartParticle[] = [];

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.age++;

        // Upward velocity smoothly decelerates to gentle buoyancy drift
        p.vy += (p.targetVy - p.vy) * 0.055;
        p.y += p.vy;

        // Subtle horizontal sway as it drifts upwards
        p.swayPhase += p.swaySpeed;
        p.x += p.vx + Math.sin(p.swayPhase) * p.swayAmp;
        p.rotation += p.vRot;

        // Gentle bloom scale in the first 20 frames
        if (p.age < 20) {
          p.bloomScale += (1.0 - p.bloomScale) * 0.18;
          p.alpha = (p.age / 20) * p.maxAlpha;
        } else {
          p.bloomScale = 1.0 + Math.sin(p.age * 0.06) * 0.06;
          // Fade out as it nears top of screen or ages out
          const lifeProgress = p.age / p.maxLife;
          const topFade = Math.max(0, Math.min(1, p.y / (window.innerHeight * 0.25)));
          if (lifeProgress > 0.75) {
            p.alpha = ((1 - lifeProgress) / 0.25) * p.maxAlpha * topFade;
          } else {
            p.alpha = p.maxAlpha * topFade;
          }
        }

        // Keep particle alive while on screen and with remaining opacity
        if (p.y > -40 && p.alpha > 0.01 && p.age < p.maxLife) {
          alive.push(p);

          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rotation);
          const currentSize = p.size * p.bloomScale;

          if (p.type === 'heart') {
            ctx.globalAlpha = Math.max(0, Math.min(1, p.alpha));
            ctx.fillStyle = p.color;
            ctx.shadowColor = p.color;
            ctx.shadowBlur = 8;

            if (heartPathRef.current) {
              ctx.translate(-currentSize / 2, -currentSize / 2);
              const scale = currentSize / 24;
              ctx.scale(scale, scale);
              ctx.fill(heartPathRef.current);
            } else {
              // Fallback custom heart path
              ctx.beginPath();
              const s = currentSize * 0.5;
              ctx.moveTo(0, s * 0.3);
              ctx.bezierCurveTo(-s * 0.6, -s * 0.4, -s * 1.1, -s * 0.2, -s * 1.1, s * 0.5);
              ctx.bezierCurveTo(-s * 1.1, s * 1.0, -s * 0.5, s * 1.4, 0, s * 1.9);
              ctx.bezierCurveTo(s * 0.5, s * 1.4, s * 1.1, s * 1.0, s * 1.1, s * 0.5);
              ctx.bezierCurveTo(s * 1.1, -s * 0.2, s * 0.6, -s * 0.4, 0, s * 0.3);
              ctx.closePath();
              ctx.fill();
            }
          } else {
            // Luminous 4-Point Rising Star Sparkle
            ctx.globalAlpha = Math.max(0, Math.min(1, p.alpha));
            ctx.fillStyle = p.color;
            ctx.shadowColor = p.color;
            ctx.shadowBlur = 7;

            ctx.beginPath();
            const rOuter = currentSize * 0.75;
            const rInner = currentSize * 0.2;
            for (let k = 0; k < 8; k++) {
              const angle = (k * Math.PI) / 4;
              const r = k % 2 === 0 ? rOuter : rInner;
              const px = Math.cos(angle) * r;
              const py = Math.sin(angle) * r;
              if (k === 0) ctx.moveTo(px, py);
              else ctx.lineTo(px, py);
            }
            ctx.closePath();
            ctx.fill();
          }

          ctx.restore();
        }
      }

      particlesRef.current = alive;

      if (alive.length > 0 || performance.now() - startTimeRef.current < durationMs) {
        animFrameRef.current = requestAnimationFrame(renderLoop);
      } else {
        isRunningRef.current = false;
        if (onCompleteRef.current) onCompleteRef.current();
      }
    };

    animFrameRef.current = requestAnimationFrame(renderLoop);

    return () => {
      window.removeEventListener('resize', updateCanvasSize);
      if (animFrameRef.current) {
        cancelAnimationFrame(animFrameRef.current);
        animFrameRef.current = null;
      }
      timeoutsRef.current.forEach(clearTimeout);
      timeoutsRef.current = [];
      isRunningRef.current = false;
    };
  }, [isActive, triggerKey, durationMs]);

  if (!isActive) return null;

  return createPortal(
    <canvas
      ref={canvasRef}
      className="fixed inset-0 pointer-events-none z-50 overflow-hidden select-none"
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        width: '100vw',
        height: '100vh',
        pointerEvents: 'none',
        zIndex: 9999,
      }}
      aria-hidden="true"
    />,
    document.body
  );
};
