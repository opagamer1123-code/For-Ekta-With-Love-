import React, { useEffect, useState } from 'react';

interface Particle {
  id: number;
  x: number;
  size: number;
  duration: number;
  delay: number;
  type: 'petal' | 'heart' | 'sparkle';
  initialRotation: number;
  swayPattern: number; // 1, 2, 3, or 4
  swayDuration: number;
  swayDelay: number;
  opacity: number;
}

export const FloatingPetals: React.FC = () => {
  const [particles, setParticles] = useState<Particle[]>([]);
  const [isEnabled, setIsEnabled] = useState(true);

  useEffect(() => {
    // Minimalist elegance: 4 quiet petals on mobile, 7 on desktop with delicate low opacity
    const isMobile = typeof window !== 'undefined' && window.innerWidth < 640;
    const count = isMobile ? 4 : 7;

    const items: Particle[] = Array.from({ length: count }).map((_, i) => ({
      id: i,
      x: Math.random() * 88 + 6, // comfortable margins away from edge
      size: Math.random() * 6 + 8, // subtle 8-14px size
      duration: Math.random() * 12 + 22, // very slow 22-34s graceful fall
      delay: Math.random() * 14,
      type: i % 2 === 0 ? 'petal' : 'heart',
      initialRotation: Math.random() * 50 - 25, // natural tilt between -25° and +25°
      swayPattern: (i % 4) + 1,
      swayDuration: Math.random() * 2 + 4.5,
      swayDelay: Math.random() * 4,
      opacity: Math.random() * 0.12 + 0.08, // quiet, whisper-soft opacity (0.08 - 0.20)
    }));
    setParticles(items);
  }, []);

  if (!isEnabled) {
    return (
      <button
        onClick={() => setIsEnabled(true)}
        className="fixed bottom-4 left-4 z-40 text-xs px-2.5 py-1.5 rounded-full bg-[#FFF8ED]/80 hover:bg-[#FFF8ED] text-[#A64D68] border border-[#F8DCE5] shadow-xs transition-colors cursor-pointer"
        title="Enable background petals"
        aria-label="Enable floating romantic petals"
      >
        🌸 Petals: Off
      </button>
    );
  }

  return (
    <div
      className="fixed inset-0 pointer-events-none overflow-hidden z-10 select-none"
      aria-hidden="true"
    >
      {particles.map((p) => (
        <div
          key={p.id}
          className="floating-petal-anim absolute top-[-48px] will-change-transform"
          style={{
            left: `${p.x}%`,
            animation: `floatingPetalFall ${p.duration}s linear infinite`,
            animationDelay: `${p.delay}s`,
            opacity: p.opacity,
            transform: 'translateZ(0)',
          }}
        >
          {/* Subtle Organic Rotational Tumbler and Sway Container */}
          <div
            className="floating-petal-anim will-change-transform"
            style={{
              animation: `petalSwayTumble${p.swayPattern} ${p.swayDuration}s ease-in-out infinite alternate`,
              animationDelay: `${p.swayDelay}s`,
              transformOrigin: '50% 65%', // Pendulum center near lower mid-stem for natural aerodynamic sway
            }}
          >
            {p.type === 'petal' && (
              <svg
                width={p.size}
                height={p.size * 1.45}
                viewBox="0 0 24 34"
                fill="none"
                style={{
                  transform: `rotate(${p.initialRotation}deg)`,
                  filter: 'drop-shadow(0 1px 2px rgba(166, 77, 104, 0.12))',
                }}
              >
                <defs>
                  <linearGradient id={`petal-grad-${p.id}`} x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#FFF2F6" />
                    <stop offset="60%" stopColor="#F8DCE5" />
                    <stop offset="100%" stopColor="#E5A6B7" />
                  </linearGradient>
                </defs>
                <path
                  d="M12 0C18.5 8 24 19 20 29C16 35.5 8 33.5 4 29C-0.5 22.5 5.5 8 12 0Z"
                  fill={`url(#petal-grad-${p.id})`}
                  stroke="#E2A9B8"
                  strokeWidth="0.75"
                />
                {/* Delicate inner petal vein for organic realism */}
                <path
                  d="M12 5C12.5 13 12.2 22 12 28"
                  stroke="#E2A9B8"
                  strokeWidth="0.5"
                  strokeOpacity="0.45"
                  strokeLinecap="round"
                />
              </svg>
            )}

            {p.type === 'heart' && (
              <svg
                width={p.size}
                height={p.size}
                viewBox="0 0 24 24"
                fill="#A64D68"
                fillOpacity="0.45"
                style={{
                  transform: `rotate(${p.initialRotation * 0.4}deg)`,
                }}
              >
                <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
              </svg>
            )}

            {p.type === 'sparkle' && (
              <svg
                width={p.size * 0.85}
                height={p.size * 0.85}
                viewBox="0 0 24 24"
                fill="#D48C9E"
                fillOpacity="0.55"
                style={{
                  transform: `rotate(${p.initialRotation * 0.5}deg)`,
                }}
              >
                <path d="M12 0L14.5 9.5L24 12L14.5 14.5L12 24L9.5 14.5L0 12L9.5 9.5L12 0Z" />
              </svg>
            )}
          </div>
        </div>
      ))}

      <style>{`
        /* Steady downward descent */
        @keyframes floatingPetalFall {
          0% {
            transform: translate3d(0, -60px, 0);
          }
          100% {
            transform: translate3d(0, 108vh, 0);
          }
        }

        /* Pattern 1: Clockwise-biased organic rocking with subtle 3D paper tilt */
        @keyframes petalSwayTumble1 {
          0% {
            transform: translateX(-24px) rotate(-22deg) rotateY(-18deg) rotateX(10deg);
          }
          50% {
            transform: translateX(4px) rotate(4deg) rotateY(6deg) rotateX(-6deg);
          }
          100% {
            transform: translateX(28px) rotate(26deg) rotateY(16deg) rotateX(12deg);
          }
        }

        /* Pattern 2: Counter-clockwise biased organic rocking */
        @keyframes petalSwayTumble2 {
          0% {
            transform: translateX(26px) rotate(24deg) rotateY(16deg) rotateX(-12deg);
          }
          50% {
            transform: translateX(-4px) rotate(-6deg) rotateY(-8deg) rotateX(8deg);
          }
          100% {
            transform: translateX(-28px) rotate(-26deg) rotateY(-18deg) rotateX(10deg);
          }
        }

        /* Pattern 3: Soft pendulum sway with gentle pitch oscillation */
        @keyframes petalSwayTumble3 {
          0% {
            transform: translateX(-18px) rotate(-16deg) rotateX(15deg);
          }
          50% {
            transform: translateX(12px) rotate(6deg) rotateX(-10deg);
          }
          100% {
            transform: translateX(22px) rotate(20deg) rotateX(14deg);
          }
        }

        /* Pattern 4: Breezy leaf flutter with gentle yaw twist */
        @keyframes petalSwayTumble4 {
          0% {
            transform: translateX(20px) rotate(18deg) rotateY(-20deg);
          }
          50% {
            transform: translateX(-8px) rotate(-4deg) rotateY(10deg);
          }
          100% {
            transform: translateX(-24px) rotate(-22deg) rotateY(22deg);
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .floating-petal-anim {
            animation: none !important;
            transform: none !important;
          }
        }
      `}</style>
    </div>
  );
};

