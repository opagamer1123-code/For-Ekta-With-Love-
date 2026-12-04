import React, { useEffect, useRef, useState, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { Heart, Sparkles, X, RefreshCw } from 'lucide-react';

interface HeartConfettiCelebrationProps {
  onDismiss: () => void;
  title?: string;
  subtitle?: string;
}

interface ConfettiPiece {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  shape: 'heart' | 'star' | 'circle';
  isGlitter: boolean;
  rotX: number;
  rotY: number;
  rotZ: number;
  vRotX: number;
  vRotY: number;
  vRotZ: number;
  opacity: number;
  swaySpeed: number;
  swayDist: number;
  swayOffset: number;
  isBuoyant?: boolean;
}

// Rich, vibrant, multi-colored romantic celebration palette
const COLORFUL_HEART_PALETTE = [
  '#FF1493', // Deep Pink
  '#FF2A85', // Electric Rose
  '#FF4D6D', // Neon Coral
  '#F72585', // Radiant Magenta
  '#B5179E', // Royal Orchid
  '#7209B7', // Electric Violet
  '#3A0CA3', // Deep Indigo
  '#4CC9F0', // Sky Sparkle Cyan
  '#06D6A0', // Mint Turquoise
  '#FFD166', // Bright Sun Gold
  '#FF9E00', // Warm Amber
  '#E63946', // Vibrant Ruby Crimson
  '#FFAFCC', // Cotton Candy Pink
  '#FFF0F5', // Opal Pearl White
  '#F3C68F', // Champagne Gold
];

export const HeartConfettiCelebration: React.FC<HeartConfettiCelebrationProps> = ({
  onDismiss,
  title = 'She Said Yes! ♡',
  subtitle = 'A colorful heart confetti blast for Ekta ✨',
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const piecesRef = useRef<ConfettiPiece[]>([]);
  const animFrameRef = useRef<number | null>(null);
  const startTimeRef = useRef<number>(performance.now());
  const onDismissRef = useRef(onDismiss);
  onDismissRef.current = onDismiss;
  const lastProgressRef = useRef<number>(100);
  const [progress, setProgress] = useState<number>(100);

  // Initialize or re-blast colorful heart confetti
  const spawnConfettiBlast = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const width = canvas.width;
    const height = canvas.height;
    const isMobile = width < 640;

    // Optimized particle count: 110-150 on mobile, 220-300 on desktop for 60fps
    const totalCount = isMobile
      ? Math.min(140, Math.max(90, Math.floor(width / 3.8)))
      : Math.min(280, Math.max(180, Math.floor(width / 4.2)));

    const newPieces: ConfettiPiece[] = [];
    const centerX = width * 0.5;
    const centerY = height * 0.45;

    for (let i = 0; i < totalCount; i++) {
      let x = centerX;
      let y = centerY;
      let vx = 0;
      let vy = 0;
      let isBuoyant = false;

      // Distribution:
      // 50% Center 360-degree explosion
      // 20% Bottom-Left cannon shooting diagonally up-right
      // 20% Bottom-Right cannon shooting diagonally up-left
      // 10% Buoyant upward-floating ambient hearts
      const blastType = i / totalCount;

      if (blastType < 0.5) {
        // Center radial explosion
        const angle = Math.random() * Math.PI * 2;
        const speed = Math.random() * 15 + 6;
        x = centerX + (Math.random() - 0.5) * 40;
        y = centerY + (Math.random() - 0.5) * 40;
        vx = Math.cos(angle) * speed;
        vy = Math.sin(angle) * speed - (Math.random() * 8 + 3);
      } else if (blastType < 0.7) {
        // Bottom-left corner cannon
        const angle = -Math.PI * (0.2 + Math.random() * 0.25); // -36° to -81°
        const speed = Math.random() * 18 + 10;
        x = width * 0.05 + Math.random() * 30;
        y = height * 0.85 + Math.random() * 40;
        vx = Math.cos(angle) * speed;
        vy = Math.sin(angle) * speed;
      } else if (blastType < 0.9) {
        // Bottom-right corner cannon
        const angle = -Math.PI * (0.55 + Math.random() * 0.25); // -99° to -144°
        const speed = Math.random() * 18 + 10;
        x = width * 0.95 - Math.random() * 30;
        y = height * 0.85 + Math.random() * 40;
        vx = Math.cos(angle) * speed;
        vy = Math.sin(angle) * speed;
      } else {
        // Buoyant ambient hearts rising from bottom
        isBuoyant = true;
        x = Math.random() * width;
        y = height + Math.random() * 40;
        vx = (Math.random() - 0.5) * 2;
        vy = -(Math.random() * 2.5 + 1.2);
      }

      // Shape: 88% Heart, 8% Star, 4% Sparkle Circle
      const randShape = Math.random();
      const shape: 'heart' | 'star' | 'circle' =
        randShape < 0.88 ? 'heart' : randShape < 0.96 ? 'star' : 'circle';

      const color = COLORFUL_HEART_PALETTE[Math.floor(Math.random() * COLORFUL_HEART_PALETTE.length)];
      const size =
        shape === 'heart'
          ? Math.random() * 16 + 12 // 12px to 28px colorful hearts
          : Math.random() * 10 + 6;

      newPieces.push({
        x,
        y,
        vx,
        vy,
        size,
        color,
        shape,
        isGlitter: Math.random() < 0.35,
        rotX: Math.random() * Math.PI * 2,
        rotY: Math.random() * Math.PI * 2,
        rotZ: Math.random() * Math.PI * 2,
        vRotX: (Math.random() - 0.5) * 0.16,
        vRotY: (Math.random() - 0.5) * 0.18,
        vRotZ: (Math.random() - 0.5) * 0.12,
        opacity: Math.random() * 0.15 + 0.85,
        swaySpeed: Math.random() * 0.04 + 0.02,
        swayDist: Math.random() * 3.2 + 1.4,
        swayOffset: Math.random() * Math.PI * 2,
        isBuoyant,
      });
    }

    piecesRef.current = newPieces;
    startTimeRef.current = performance.now();
  }, []);

  // Handle Blast Again button click
  const handleBlastAgain = () => {
    spawnConfettiBlast();
    setProgress(100);
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', handleResize);

    spawnConfettiBlast();

    // High-precision romantic curved heart vector renderer
    const drawHeart = (c: CanvasRenderingContext2D, size: number) => {
      c.beginPath();
      const topY = size * 0.28;
      c.moveTo(0, topY);
      // Left top curved lobe
      c.bezierCurveTo(0, -size * 0.22, -size * 0.54, -size * 0.22, -size * 0.54, topY);
      // Left bottom taper to tip
      c.bezierCurveTo(-size * 0.54, size * 0.65, -size * 0.08, size * 0.9, 0, size * 1.05);
      // Right bottom taper to tip
      c.bezierCurveTo(size * 0.08, size * 0.9, size * 0.54, size * 0.65, size * 0.54, topY);
      // Right top curved lobe
      c.bezierCurveTo(size * 0.54, -size * 0.22, 0, -size * 0.22, 0, topY);
      c.closePath();
      c.fill();
    };

    // Five-point star drawing routine for glitter sparkles
    const drawStar = (c: CanvasRenderingContext2D, size: number) => {
      c.beginPath();
      const spikes = 5;
      const outerRadius = size * 0.7;
      const innerRadius = size * 0.32;
      let rot = (Math.PI / 2) * 3;
      let x = 0;
      let y = 0;
      const step = Math.PI / spikes;

      c.moveTo(0, -outerRadius);
      for (let i = 0; i < spikes; i++) {
        x = Math.cos(rot) * outerRadius;
        y = Math.sin(rot) * outerRadius;
        c.lineTo(x, y);
        rot += step;

        x = Math.cos(rot) * innerRadius;
        y = Math.sin(rot) * innerRadius;
        c.lineTo(x, y);
        rot += step;
      }
      c.lineTo(0, -outerRadius);
      c.closePath();
      c.fill();
    };

    const TOTAL_DURATION_SEC = 8.0;

    const render = (now: number) => {
      const elapsed = (now - startTimeRef.current) / 1000;
      ctx.clearRect(0, 0, width, height);

      // Update remaining progress bar only when integer value changes
      const remainingRatio = Math.max(0, 1 - elapsed / TOTAL_DURATION_SEC);
      const nextProgress = Math.round(remainingRatio * 100);
      if (nextProgress !== lastProgressRef.current) {
        lastProgressRef.current = nextProgress;
        setProgress(nextProgress);
      }

      // Global fade out during last 1.8 seconds
      const fadeStart = TOTAL_DURATION_SEC - 1.8;
      const globalAlpha = elapsed > fadeStart ? Math.max(0, 1 - (elapsed - fadeStart) / 1.8) : 1;

      const pieces = piecesRef.current;

      for (let i = 0; i < pieces.length; i++) {
        const p = pieces[i];

        if (p.isBuoyant) {
          // Buoyant ambient hearts drift upwards
          p.vy *= 0.99;
          p.x += p.vx + Math.sin(now * 0.003 * p.swaySpeed + p.swayOffset) * p.swayDist;
          p.y += p.vy;
        } else {
          // Falling / exploding confetti physics
          p.vy += 0.15; // Soft gentle gravity
          p.vx *= 0.982; // Air friction
          p.vy *= 0.982;
          p.vy = Math.min(p.vy, 4.2); // Terminal flutter velocity

          // Horizontal fluttering sway
          p.x += p.vx + Math.sin(now * 0.003 * p.swaySpeed + p.swayOffset) * p.swayDist;
          p.y += p.vy;
        }

        // 3D rotations for tumbling effect
        p.rotX += p.vRotX;
        p.rotY += p.vRotY;
        p.rotZ += p.vRotZ;

        // 3D projection scaling
        const scaleX = Math.cos(p.rotY);
        const scaleY = Math.cos(p.rotX);

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotZ);
        ctx.scale(scaleX, scaleY);

        ctx.globalAlpha = p.opacity * globalAlpha * Math.abs(scaleX * scaleY * 0.45 + 0.55);
        ctx.fillStyle = p.color;

        // Draw shape
        if (p.shape === 'heart') {
          drawHeart(ctx, p.size);
        } else if (p.shape === 'star') {
          drawStar(ctx, p.size);
        } else {
          ctx.beginPath();
          ctx.arc(0, 0, p.size * 0.45, 0, Math.PI * 2);
          ctx.fill();
        }

        // Specular metallic sheen / glossy highlight when facing viewer
        if (p.isGlitter && Math.abs(scaleX) > 0.4) {
          ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
          ctx.beginPath();
          ctx.arc(-p.size * 0.14, p.size * 0.28, p.size * 0.18, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.restore();

        // Continuous shower respawn during active celebration window (first 5.5s)
        if (!p.isBuoyant && p.y > height + 35 && elapsed < 5.5) {
          p.y = -25 - Math.random() * 30;
          p.x = Math.random() * width;
          p.vy = Math.random() * 2.2 + 1.8;
          p.vx = (Math.random() - 0.5) * 2.4;
          // Randomize color again on respawn for vibrant variety
          p.color = COLORFUL_HEART_PALETTE[Math.floor(Math.random() * COLORFUL_HEART_PALETTE.length)];
        }
      }

      if (elapsed < TOTAL_DURATION_SEC && globalAlpha > 0.01) {
        animFrameRef.current = requestAnimationFrame(render);
      } else {
        onDismissRef.current();
      }
    };

    animFrameRef.current = requestAnimationFrame(render);

    return () => {
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
      window.removeEventListener('resize', handleResize);
    };
  }, [spawnConfettiBlast]);

  if (typeof document === 'undefined') return null;

  return createPortal(
    <div
      className="fixed inset-0 z-[9998] pointer-events-none flex flex-col items-center justify-between overflow-hidden"
      aria-label="Colorful heart-shaped confetti celebration overlay"
      role="status"
    >
      {/* Full Viewport Canvas */}
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full pointer-events-none" />

      {/* Celebratory Floating Glass Banner */}
      <div className="relative z-10 mt-14 sm:mt-16 pointer-events-auto animate-[celebrateBannerIn_0.6s_cubic-bezier(0.16,1,0.3,1)_both] max-w-[92vw]">
        <div className="relative bg-gradient-to-r from-[#FFFDF9]/95 via-[#FFF5F8]/95 to-[#FFFDF9]/95 backdrop-blur-md border-2 border-[#FF1493]/30 shadow-[0_12px_40px_rgba(247,37,133,0.32)] rounded-full px-4 sm:px-7 py-2.5 sm:py-3 flex items-center gap-2.5 sm:gap-4 overflow-hidden">
          {/* Subtle animated rainbow gradient border shimmer */}
          <div className="absolute inset-x-0 bottom-0 h-0.5 bg-gradient-to-r from-[#FF1493] via-[#7209B7] via-[#4CC9F0] via-[#FFD166] to-[#FF4D6D] opacity-80" />

          {/* Animated Heart Icon Badge */}
          <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-gradient-to-tr from-[#FF1493] to-[#FF4D6D] text-white flex items-center justify-center shadow-sm shrink-0">
            <Heart className="w-4 h-4 sm:w-4.5 sm:h-4.5 fill-white animate-pulse" />
          </div>

          {/* Title and Subtitle */}
          <div className="text-left min-w-0 pr-1">
            <div className="flex items-center gap-1.5">
              <span className="font-handwriting text-2xl sm:text-3xl text-[#B5179E] leading-none block whitespace-nowrap">
                {title}
              </span>
              <Sparkles className="w-4 h-4 text-[#FFD166] shrink-0 animate-spin" style={{ animationDuration: '5s' }} />
            </div>
            <span className="text-[10px] sm:text-[11px] text-[#7A5B64] font-sans font-medium block truncate">
              {subtitle}
            </span>
          </div>

          {/* Action Buttons: Blast Again & Close */}
          <div className="flex items-center gap-1.5 shrink-0 pl-1">
            <button
              onClick={handleBlastAgain}
              className="inline-flex items-center gap-1 px-2.5 py-1 sm:py-1.5 rounded-full bg-[#FFE4E6] hover:bg-[#FFCCD8] text-[#C9184A] text-xs font-medium transition-transform active:scale-95 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-[#FF1493] cursor-pointer"
              title="Blast more colorful hearts"
              aria-label="Blast more colorful heart confetti"
            >
              <RefreshCw className="w-3 h-3 animate-spin" style={{ animationDuration: '8s' }} />
              <span className="hidden sm:inline">Blast Again</span>
              <span className="sm:hidden">Blast</span>
            </button>

            <button
              onClick={onDismiss}
              className="w-7 h-7 rounded-full bg-[#F8DCE5]/80 hover:bg-[#F8DCE5] text-[#A64D68] flex items-center justify-center transition-colors focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-[#A64D68] cursor-pointer"
              title="Dismiss confetti"
              aria-label="Dismiss heart confetti shower"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Small Timer Indicator */}
        <div className="w-32 h-1 bg-[#F8DCE5]/60 rounded-full mx-auto mt-1.5 overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-[#FF1493] to-[#7209B7] rounded-full transition-all duration-300 ease-linear"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      <style>{`
        @keyframes celebrateBannerIn {
          from {
            opacity: 0;
            transform: translateY(-24px) scale(0.92);
          }
          to {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }
      `}</style>
    </div>,
    document.body
  );
};
