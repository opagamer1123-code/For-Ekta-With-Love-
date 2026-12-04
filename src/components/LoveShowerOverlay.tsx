import React, { useMemo } from 'react';
import { createPortal } from 'react-dom';

interface LoveShowerOverlayProps {
  isActive: boolean;
}

interface FallingHeart {
  id: number;
  left: number; // 3% to 97% percentage across screen
  size: number; // small: 10px to 16px
  duration: number; // 9s to 18s for gentle, calm, lag-free descent
  delay: number; // staggered delays
  swayX: number; // gentle horizontal drift in px (-24px to +24px)
  rotation: number; // subtle natural rotation (-35deg to +35deg)
  opacity: number; // 0.25 to 0.55 gentle translucency
  color: string; // delicate shades of rose pink
}

// Curated romantic semi-transparent pink palette
const SHOWER_PINK_PALETTE = [
  '#F8BBD0', // Soft Pastel Blush
  '#F48FB1', // Blossom Pink
  '#FFB6C1', // Light Rose Pink
  '#FF80AB', // Candy Rose Pink
  '#FFCCD8', // Petal Pink
  '#FCE4EC', // Whisper Pink
  '#EDA4B8', // Dusty Rose Blush
  '#FFC1D3', // Cotton Candy Pink
];

export const LoveShowerOverlay: React.FC<LoveShowerOverlayProps> = ({ isActive }) => {
  // Ultra-lightweight heart count: 10 on mobile, 20 on desktop (dramatically reduced from 200/55 to eliminate lag)
  const hearts: FallingHeart[] = useMemo(() => {
    const list: FallingHeart[] = [];
    const isMobile =
      typeof window !== 'undefined' &&
      (window.innerWidth < 768 ||
        (navigator.maxTouchPoints > 0 && Math.min(window.screen.width, window.screen.height) < 768));

    const count = isMobile ? 10 : 20;

    for (let i = 0; i < count; i++) {
      const left = (i / count) * 92 + 4;
      const size = Math.floor(Math.random() * 6) + 10; // Small hearts: 10px to 16px
      const duration = Math.random() * 8 + 9.5; // Slow, dreamy 9.5s to 17.5s
      const delay = -(Math.random() * 16);
      const swayX = (Math.random() - 0.5) * (isMobile ? 24 : 44);
      const rotation = (Math.random() - 0.5) * 50;
      const opacity = Math.random() * 0.3 + 0.25;
      const color = SHOWER_PINK_PALETTE[i % SHOWER_PINK_PALETTE.length];

      list.push({
        id: i,
        left,
        size,
        duration,
        delay,
        swayX,
        rotation,
        opacity,
        color,
      });
    }

    return list;
  }, []);

  if (!isActive) return null;

  const content = (
    <div
      className="fixed inset-0 pointer-events-none z-[9999] overflow-hidden select-none"
      style={{
        width: '100vw',
        maxWidth: '100%',
        contain: 'strict',
      }}
      aria-hidden="true"
    >
      <style>{`
        /* Single hardware-accelerated compositor animation for zero lag */
        @keyframes gentleHeartRain {
          0% {
            transform: translate3d(0, -40px, 0) rotate(0deg);
            opacity: 0;
          }
          12% {
            opacity: var(--rain-opacity, 0.4);
          }
          88% {
            opacity: var(--rain-opacity, 0.4);
            transform: translate3d(calc(var(--rain-sway, 15px) * 0.85), 88vh, 0) rotate(calc(var(--rain-rot, 20deg) * 0.85));
          }
          100% {
            opacity: 0;
            transform: translate3d(var(--rain-sway, 15px), 104vh, 0) rotate(var(--rain-rot, 20deg));
          }
        }
      `}</style>

      {hearts.map((h) => (
        <div
          key={h.id}
          className="absolute top-0 pointer-events-none will-change-transform"
          style={
            {
              left: `${h.left}%`,
              width: `${h.size}px`,
              height: `${h.size}px`,
              animationName: 'gentleHeartRain',
              animationDuration: `${h.duration}s`,
              animationTimingFunction: 'cubic-bezier(0.25, 0.1, 0.25, 1)',
              animationIterationCount: 'infinite',
              animationDelay: `${h.delay}s`,
              '--rain-sway': `${h.swayX}px`,
              '--rain-rot': `${h.rotation}deg`,
              '--rain-opacity': h.opacity,
              color: h.color,
            } as React.CSSProperties
          }
        >
          <svg viewBox="0 0 24 24" fill="currentColor" className="w-full h-full">
            <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
          </svg>
        </div>
      ))}
    </div>
  );

  return typeof document !== 'undefined' ? createPortal(content, document.body) : null;
};
