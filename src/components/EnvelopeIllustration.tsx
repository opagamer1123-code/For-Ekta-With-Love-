import React from 'react';
import { Heart, Sparkles } from 'lucide-react';

export type EnvelopeAnimationPhase =
  | 'closed'
  | 'seal-press'
  | 'seal-break'
  | 'flap-opening'
  | 'letter-sliding'
  | 'letter-reveal'
  | 'revealed';

interface EnvelopeIllustrationProps {
  phase: EnvelopeAnimationPhase;
  onSealClick: () => void;
  disabled?: boolean;
}

export const EnvelopeIllustration: React.FC<EnvelopeIllustrationProps> = ({
  phase,
  onSealClick,
  disabled = false,
}) => {
  const [flapFoldedBack, setFlapFoldedBack] = React.useState(false);

  React.useEffect(() => {
    if (phase === 'flap-opening') {
      // Flap rotates 180deg over 850ms. After ~400ms it passes 90deg and folds behind the back plate.
      const timer = setTimeout(() => {
        setFlapFoldedBack(true);
      }, 400);
      return () => clearTimeout(timer);
    } else if (
      phase === 'letter-sliding' ||
      phase === 'letter-reveal' ||
      phase === 'revealed'
    ) {
      setFlapFoldedBack(true);
    } else {
      setFlapFoldedBack(false);
    }
  }, [phase]);

  const isFlapOpened =
    phase === 'flap-opening' ||
    phase === 'letter-sliding' ||
    phase === 'letter-reveal' ||
    phase === 'revealed';

  const isLetterSliding = phase === 'letter-sliding';
  const isLetterRevealed = phase === 'letter-reveal' || phase === 'revealed';

  const isSealPressed = phase === 'seal-press';
  const isSealBreaking = phase === 'seal-break';
  const isSealGone =
    phase === 'flap-opening' ||
    phase === 'letter-sliding' ||
    phase === 'letter-reveal' ||
    phase === 'revealed';

  return (
    <div
      className="relative w-full max-w-[min(340px,calc(100vw-2.5rem))] sm:max-w-[400px] md:max-w-[440px] h-[225px] xs:h-[240px] sm:h-[265px] md:h-[285px] mx-auto select-none my-3 sm:my-5 transition-transform duration-500 hover:scale-[1.01]"
      style={{ perspective: '1400px' }}
      aria-label="Handmade luxury wedding stationery envelope for Ekta"
    >
      {/* 1. Natural desk shadow & ambient warm glow */}
      <div
        className="absolute inset-0 bg-gradient-to-b from-[#F4DDE1]/40 via-[#F8F0E5]/50 to-[#9A7866]/15 rounded-3xl blur-2xl -z-10 transform translate-y-6 scale-95 pointer-events-none"
        aria-hidden="true"
      />

      {/* Floating Rose Petals bursting softly as the envelope flap opens and letter emerges */}
      {(phase === 'flap-opening' || phase === 'letter-sliding') && (
        <div className="absolute inset-0 pointer-events-none z-50 overflow-visible" aria-hidden="true">
          {[...Array(6)].map((_, i) => (
            <div
              key={i}
              className="absolute w-3.5 h-4.5 opacity-85 animate-[cinematicPetalDrift_2.2s_cubic-bezier(0.2,0.8,0.2,1)_forwards]"
              style={{
                left: `${20 + i * 11}%`,
                top: `${32 - (i % 3) * 8}%`,
                animationDelay: `${i * 100}ms`,
              }}
            >
              <svg viewBox="0 0 24 32" fill="none" className="w-full h-full">
                <path
                  d="M12 0C18 8 24 18 20 28C16 34 8 32 4 28C0 22 6 8 12 0Z"
                  fill="#F4DDE1"
                  stroke="#C7A66A"
                  strokeWidth="0.6"
                />
              </svg>
            </div>
          ))}
        </div>
      )}

      {/* 2. Main Physical Envelope Assembly */}
      <div className="relative w-full h-full overflow-visible">

        {/* ========================================================================= */}
        {/* LAYER A: BACK PLATE (z-index: 4) - Handmade cream paper cavity           */}
        {/* ========================================================================= */}
        <div className="absolute inset-0 bg-[#F8F0E5] rounded-2xl border border-[rgba(199,166,106,0.32)] shadow-[0_16px_36px_rgba(105,61,80,0.1)] z-[4] overflow-hidden">
          {/* Subtle interior lining gradient */}
          <div
            className="absolute inset-0 bg-gradient-to-b from-[#F4DDE1]/30 via-[#F8F0E5]/60 to-[#FFF8ED]"
            aria-hidden="true"
          />
          {/* Delicate champagne-gold stationery crest watermark */}
          <div
            className="absolute top-5 left-1/2 -translate-x-1/2 w-32 h-20 opacity-20 text-[#C7A66A] pointer-events-none flex flex-col items-center justify-center"
            aria-hidden="true"
          >
            <svg viewBox="0 0 80 50" fill="none" stroke="currentColor" strokeWidth="0.8">
              <path d="M40 5 Q25 25 10 30 Q25 35 40 18 Q55 35 70 30 Q55 25 40 5 Z" fill="#F4DDE1" fillOpacity="0.4" />
              <circle cx="40" cy="18" r="3" fill="#C7A66A" />
            </svg>
            <span className="font-editorial text-[9px] uppercase tracking-widest text-[#693D50]/60 mt-1 font-semibold">
              E · With Love
            </span>
          </div>
          {/* Subtle champagne gold bottom edge rule */}
          <div className="absolute bottom-2 left-8 right-8 h-px bg-gradient-to-r from-transparent via-[#C7A66A]/30 to-transparent" />
        </div>

        {/* ========================================================================= */}
        {/* LAYER B: THE 3D ROTATING CONTOURED TOP FLAP                               */}
        {/* - Softened European contour with delicate champagne-gold foil border      */}
        {/* - Rotates backwards from 0deg to 180deg                                   */}
        {/* ========================================================================= */}
        <div
          className="absolute top-0 left-0 right-0 h-[146px]"
          style={{
            transformStyle: 'preserve-3d',
            transformOrigin: '50% 0%',
            transform: isFlapOpened ? 'rotateX(180deg)' : 'rotateX(0deg)',
            transition: 'transform 850ms cubic-bezier(0.35, 0, 0.25, 1)',
            zIndex: flapFoldedBack ? 2 : 30,
          }}
          aria-hidden="true"
        >
          {/* FACE 1: OUTER FLAP (Facing front when closed) */}
          <div
            className="absolute inset-0"
            style={{
              backfaceVisibility: 'hidden',
              WebkitBackfaceVisibility: 'hidden',
              transform: 'rotateX(0deg)',
            }}
          >
            <svg
              className="w-full h-full drop-shadow-[0_6px_14px_rgba(105,61,80,0.12)]"
              viewBox="0 0 440 146"
              preserveAspectRatio="none"
            >
              <defs>
                <linearGradient id="flapOuterGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#FFFDF9" />
                  <stop offset="65%" stopColor="#F8F0E5" />
                  <stop offset="100%" stopColor="#F4DDE1" />
                </linearGradient>
                <filter id="goldFlapGlow" x="-5%" y="-5%" width="110%" height="110%">
                  <feDropShadow dx="0" dy="1.5" stdDeviation="1.5" floodColor="#C7A66A" floodOpacity="0.22" />
                </filter>
              </defs>

              {/* Refined contoured flap: softened apex where wax seal rests */}
              <path
                d="M 0,0 L 210,136 Q 220,143 230,136 L 440,0 Z"
                fill="url(#flapOuterGrad)"
                stroke="rgba(199, 166, 106, 0.45)"
                strokeWidth="1.2"
                filter="url(#goldFlapGlow)"
              />

              {/* Delicate interior champagne gold foil border */}
              <path
                d="M 20,8 L 212,126 Q 220,131 228,126 L 420,8"
                stroke="rgba(199, 166, 106, 0.35)"
                strokeWidth="0.8"
                strokeDasharray="5 3"
                fill="none"
              />

              {/* Tiny gold diamond point at flap center */}
              <circle cx="220" cy="120" r="1.5" fill="#C7A66A" opacity="0.7" />
            </svg>
          </div>

          {/* FACE 2: INNER FLAP LINING (Becomes visible when folded 180° backwards) */}
          <div
            className="absolute inset-0"
            style={{
              backfaceVisibility: 'hidden',
              WebkitBackfaceVisibility: 'hidden',
              transform: 'rotateX(180deg)',
            }}
          >
            <svg
              className="w-full h-full drop-shadow-[0_-4px_12px_rgba(105,61,80,0.06)]"
              viewBox="0 0 440 146"
              preserveAspectRatio="none"
            >
              <defs>
                <linearGradient id="flapInnerGrad" x1="0" y1="1" x2="0" y2="0">
                  <stop offset="0%" stopColor="#FFF8ED" />
                  <stop offset="55%" stopColor="#F8F0E5" />
                  <stop offset="100%" stopColor="#F4DDE1" />
                </linearGradient>
              </defs>

              {/* Inverted contour pointing upward */}
              <path
                d="M 0,146 L 210,10 Q 220,3 230,10 L 440,146 Z"
                fill="url(#flapInnerGrad)"
                stroke="rgba(199, 166, 106, 0.35)"
                strokeWidth="1.2"
              />

              {/* Hinge crease shadow line */}
              <line
                x1="0"
                y1="145"
                x2="440"
                y2="145"
                stroke="rgba(105, 61, 80, 0.12)"
                strokeWidth="2"
              />

              {/* Delicate stationery floral motif inside flap */}
              <path
                d="M 215,65 Q 220,55 225,65 Q 220,75 215,65 Z"
                fill="#D99AA5"
                opacity="0.5"
              />
              <circle cx="220" cy="65" r="1.5" fill="#C7A66A" opacity="0.8" />
            </svg>
          </div>
        </div>

        {/* ========================================================================= */}
        {/* LAYER C: THE LETTER SHEET (z-index: 10)                                   */}
        {/* - Slides upwards gracefully out of the pocket when opened                 */}
        {/* ========================================================================= */}
        <div
          className={`absolute left-4 sm:left-6 right-4 sm:right-6 h-[190px] xs:h-[205px] sm:h-[225px] md:h-[240px] bg-[#FFFDF9] rounded-t-xl border border-[rgba(199,166,106,0.35)] p-4 sm:p-5 z-[10] select-none transition-all duration-700 ease-out ${
            isLetterRevealed
              ? '-translate-y-[195px] sm:-translate-y-[225px] md:-translate-y-[250px] scale-[1.015] shadow-[0_22px_45px_rgba(105,61,80,0.18)] ring-1 ring-[#C7A66A]/40 opacity-100'
              : isLetterSliding
              ? 'animate-[letterPhysicalSlide_0.9s_cubic-bezier(0.25,1,0.5,1)_forwards] shadow-[0_12px_28px_rgba(105,61,80,0.15)]'
              : 'top-5 sm:top-6 translate-y-0 opacity-95 shadow-[0_-2px_10px_rgba(105,61,80,0.05)]'
          }`}
          style={{ transformStyle: 'preserve-3d' }}
          aria-hidden="true"
        >
          {/* Subtle warm cotton stationery gradient */}
          <div className="absolute inset-0 rounded-t-xl bg-gradient-to-b from-[#FFFDF9] via-[#F8F0E5]/40 to-[#FFF8ED] pointer-events-none" />

          {/* Letterhead Header */}
          <div className="relative border-b border-[rgba(199,166,106,0.3)] pb-2 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-[#C7A66A]" />
              <span className="font-editorial text-[#693D50] text-xl sm:text-2xl font-medium tracking-wide">
                For Ekta ♡
              </span>
            </div>
            <div className="w-6 h-6 rounded-full bg-[#F8F0E5] flex items-center justify-center border border-[#C7A66A]/40 shadow-2xs">
              <Heart className="w-3.5 h-3.5 text-[#D99AA5] fill-[#D99AA5]" />
            </div>
          </div>

          {/* Letter preview content: handwritten lines peeking out */}
          <div className="relative mt-3 space-y-2">
            <p className="font-editorial italic text-[#693D50] text-base sm:text-lg leading-snug">
              Hey Ekta, I have a little story to tell you...
            </p>
            <div className="space-y-2 opacity-40 pt-1">
              <div className="h-1.5 bg-[#9A7866]/30 rounded-full w-4/5" />
              <div className="h-1.5 bg-[#9A7866]/25 rounded-full w-full" />
              <div className="h-1.5 bg-[#9A7866]/25 rounded-full w-3/4" />
              <div className="h-1.5 bg-[#9A7866]/20 rounded-full w-5/6" />
            </div>
          </div>

          {/* Pressed flower watermark at bottom corner */}
          <div className="absolute bottom-3 right-4 opacity-25 text-[#C7A66A] pointer-events-none">
            <svg viewBox="0 0 40 40" className="w-8 h-8" fill="none" stroke="currentColor" strokeWidth="0.8">
              <circle cx="20" cy="20" r="10" strokeDasharray="2 2" />
              <path d="M20 10 C15 15 15 25 20 30 C25 25 25 15 20 10 Z" fill="#F4DDE1" />
            </svg>
          </div>
        </div>

        {/* ========================================================================= */}
        {/* LAYER D: ENVELOPE FRONT POCKET (z-index: 20)                              */}
        {/* Realistically overlaps front of the letter sheet                         */}
        {/* ========================================================================= */}
        <div className="absolute inset-0 pointer-events-none z-[20]">
          <svg
            className="w-full h-full"
            viewBox="0 0 440 280"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="envLeftFoldGrad" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#FFF8ED" />
                <stop offset="85%" stopColor="#F8F0E5" />
                <stop offset="100%" stopColor="#F4DDE1" />
              </linearGradient>
              <linearGradient id="envRightFoldGrad" x1="1" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#FFF8ED" />
                <stop offset="85%" stopColor="#F8F0E5" />
                <stop offset="100%" stopColor="#F4DDE1" />
              </linearGradient>
              <linearGradient id="envBottomFoldGrad" x1="0" y1="1" x2="0" y2="0">
                <stop offset="0%" stopColor="#FFFDF9" />
                <stop offset="70%" stopColor="#F8F0E5" />
                <stop offset="100%" stopColor="#F4DDE1" />
              </linearGradient>
              <filter id="envFoldSoftShadow" x="-10%" y="-10%" width="120%" height="120%">
                <feDropShadow dx="0" dy="-2" stdDeviation="3.5" floodColor="#693D50" floodOpacity="0.08" />
              </filter>
            </defs>

            {/* Left triangular front fold */}
            <path
              d="M 0,0 L 220,146 L 0,280 Z"
              fill="url(#envLeftFoldGrad)"
              stroke="rgba(199, 166, 106, 0.28)"
              strokeWidth="1"
            />

            {/* Right triangular front fold */}
            <path
              d="M 440,0 L 220,146 L 440,280 Z"
              fill="url(#envRightFoldGrad)"
              stroke="rgba(199, 166, 106, 0.28)"
              strokeWidth="1"
            />

            {/* Bottom triangular fold (overlapping left and right) with softened top contour */}
            <path
              d="M 0,280 L 210,136 Q 220,130 230,136 L 440,280 Z"
              fill="url(#envBottomFoldGrad)"
              stroke="rgba(199, 166, 106, 0.35)"
              strokeWidth="1.1"
              filter="url(#envFoldSoftShadow)"
            />

            {/* Delicate champagne gold corner accents */}
            <g stroke="#C7A66A" strokeWidth="0.8" fill="none" opacity="0.45">
              <path d="M 16,264 Q 28,260 34,250" />
              <circle cx="34" cy="250" r="1.5" fill="#C7A66A" />
              <path d="M 424,264 Q 412,260 406,250" />
              <circle cx="406" cy="250" r="1.5" fill="#C7A66A" />
            </g>
          </svg>
        </div>

        {/* ========================================================================= */}
        {/* LAYER E: 3D REFINED DUSTY-ROSE WAX SEAL (z-index: 30)                     */}
        {/* Compact, elegant handmade seal with heart engraving and champagne rim    */}
        {/* ========================================================================= */}
        {!isSealGone && (
          <div
            className={`absolute left-1/2 top-[140px] -translate-x-1/2 -translate-y-1/2 z-[30] transition-opacity duration-400 ${
              isSealBreaking ? 'pointer-events-none' : ''
            }`}
          >
            <button
              onClick={onSealClick}
              disabled={disabled || phase !== 'closed'}
              type="button"
              className={`group cursor-pointer focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-[#C7A66A] rounded-full disabled:cursor-not-allowed relative p-2 flex items-center justify-center transition-all duration-300 ${
                isSealPressed
                  ? 'scale-90 translate-y-0.5 brightness-95'
                  : 'hover:scale-105 active:scale-95'
              }`}
              aria-label="Tap wax seal to open letter for Ekta"
              title="Tap heart seal to open letter"
            >
              {/* Subtle ambient breathing glow around seal when closed */}
              {phase === 'closed' && (
                <div
                  className="absolute inset-1 rounded-full bg-[#D99AA5]/25 animate-ping opacity-30 pointer-events-none"
                  aria-hidden="true"
                />
              )}

              {/* Sparkle burst during wax breaking */}
              {isSealBreaking && (
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-50">
                  <div className="absolute -top-3 -left-3 animate-[sparkleFlash_0.5s_ease-out_forwards]">
                    <Sparkles className="w-4 h-4 text-[#C7A66A]" />
                  </div>
                  <div className="absolute -top-2 right-1 animate-[sparkleFlash_0.55s_ease-out_50ms_forwards]">
                    <Sparkles className="w-3.5 h-3.5 text-[#F4DDE1]" />
                  </div>
                  <div className="absolute -bottom-3 left-2 animate-[sparkleFlash_0.5s_ease-out_80ms_forwards]">
                    <Sparkles className="w-3.5 h-3.5 text-[#C7A66A]" />
                  </div>
                </div>
              )}

              {/* A. INTACT SEAL / SEAL-PRESS STATE */}
              {!isSealBreaking ? (
                <div
                  className={`relative w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-gradient-to-tr from-[#693D50] via-[#D99AA5] to-[#F4DDE1] shadow-[0_6px_18px_rgba(105,61,80,0.32)] flex items-center justify-center transition-all duration-300 ${
                    isSealPressed
                      ? 'shadow-[0_2px_8px_rgba(105,61,80,0.45)] ring-2 ring-[#FFF8ED]'
                      : 'group-hover:shadow-[0_8px_24px_rgba(105,61,80,0.4)]'
                  }`}
                >
                  {/* Organic cooled wax edge with champagne gold fine rim */}
                  <div className="absolute inset-0.5 rounded-full border border-[rgba(255,255,255,0.4)] pointer-events-none" />

                  {/* Debossed inner wax bed */}
                  <div className="w-7 h-7 sm:w-8.5 sm:h-8.5 rounded-full bg-[#693D50] shadow-inner flex items-center justify-center border border-[#C7A66A]/40 relative overflow-hidden">
                    <Heart
                      className={`w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#FFF8ED] fill-[#FFF8ED] drop-shadow-[0_1px_1px_rgba(0,0,0,0.3)] transition-transform duration-200 ${
                        isSealPressed ? 'scale-90' : 'group-hover:scale-110'
                      }`}
                    />

                    {/* Hairline Fracture Cracks appearing on Press */}
                    {isSealPressed && (
                      <svg
                        className="absolute inset-0 w-full h-full pointer-events-none animate-[crackGlow_0.35s_ease-out_forwards]"
                        viewBox="0 0 40 40"
                      >
                        <path
                          d="M18,4 L20,16 L14,24 L10,36"
                          stroke="rgba(255, 248, 237, 0.95)"
                          strokeWidth="1.2"
                          fill="none"
                          strokeLinecap="round"
                        />
                        <path
                          d="M20,16 L28,22 L34,26"
                          stroke="rgba(255, 248, 237, 0.95)"
                          strokeWidth="1.2"
                          fill="none"
                          strokeLinecap="round"
                        />
                      </svg>
                    )}
                  </div>
                </div>
              ) : (
                /* B. BREAKING SEAL: NATURAL WAX SHARDS SEPARATING */
                <div className="relative w-12 h-12 sm:w-14 sm:h-14">
                  {/* Fragment 1: Top-Left Shard */}
                  <div className="absolute top-0 left-0 w-6 h-6 rounded-tl-full bg-gradient-to-br from-[#693D50] to-[#D99AA5] shadow-md border-t border-l border-white/30 animate-[shardTopLeft_0.5s_cubic-bezier(0.2,0.8,0.2,1)_forwards] flex items-center justify-center overflow-hidden">
                    <span className="text-[8px] text-white/80 font-bold ml-1 mt-1">♡</span>
                  </div>

                  {/* Fragment 2: Bottom-Left Shard */}
                  <div className="absolute bottom-0 left-0 w-6 h-6 rounded-bl-full bg-gradient-to-tr from-[#693D50] to-[#D99AA5] shadow-md border-b border-l border-white/25 animate-[shardBottomLeft_0.5s_cubic-bezier(0.2,0.8,0.2,1)_forwards]" />

                  {/* Fragment 3: Right Shard */}
                  <div className="absolute top-0 right-0 w-6 h-12 rounded-r-full bg-gradient-to-l from-[#D99AA5] to-[#693D50] shadow-md border-r border-white/30 animate-[shardRight_0.5s_cubic-bezier(0.2,0.8,0.2,1)_forwards] flex items-center justify-center">
                    <div className="w-2 h-2 rounded-full bg-white/20" />
                  </div>

                  {/* Wax crumbs scattering */}
                  <div className="absolute top-1/2 left-1/2 w-1.5 h-1.5 rounded-full bg-[#693D50] animate-[crumbScatter1_0.45s_ease-out_forwards]" />
                  <div className="absolute top-1/2 left-1/2 w-1 h-1 rounded-full bg-[#C7A66A] animate-[crumbScatter2_0.45s_ease-out_forwards]" />
                </div>
              )}
            </button>
          </div>
        )}
      </div>

      {/* Physics-accurate Keyframe Animations */}
      <style>{`
        /* Cinematic Petal drift on flap opening */
        @keyframes cinematicPetalDrift {
          0% {
            transform: translate(0, 0) rotate(0deg) scale(0.7);
            opacity: 0;
          }
          15% {
            opacity: 1;
          }
          100% {
            transform: translate(65px, -120px) rotate(220deg) scale(1.1);
            opacity: 0;
          }
        }

        /* Crack lines appearing on press */
        @keyframes crackGlow {
          0% {
            opacity: 0;
            stroke-dasharray: 40;
            stroke-dashoffset: 40;
          }
          100% {
            opacity: 1;
            stroke-dashoffset: 0;
          }
        }

        /* Wax Seal Fragment physics animations */
        @keyframes shardTopLeft {
          0% {
            transform: translate(0, 0) rotate(0deg);
            opacity: 1;
          }
          100% {
            transform: translate(-14px, -12px) rotate(-16deg) scale(0.95);
            opacity: 0;
          }
        }

        @keyframes shardBottomLeft {
          0% {
            transform: translate(0, 0) rotate(0deg);
            opacity: 1;
          }
          100% {
            transform: translate(-12px, 14px) rotate(-10deg) scale(0.95);
            opacity: 0;
          }
        }

        @keyframes shardRight {
          0% {
            transform: translate(0, 0) rotate(0deg);
            opacity: 1;
          }
          100% {
            transform: translate(16px, 4px) rotate(18deg) scale(0.95);
            opacity: 0;
          }
        }

        @keyframes crumbScatter1 {
          0% {
            transform: translate(0, 0) scale(1);
            opacity: 1;
          }
          100% {
            transform: translate(-20px, 18px) scale(0.5);
            opacity: 0;
          }
        }

        @keyframes crumbScatter2 {
          0% {
            transform: translate(0, 0) scale(1);
            opacity: 1;
          }
          100% {
            transform: translate(18px, -16px) scale(0.4);
            opacity: 0;
          }
        }

        @keyframes sparkleFlash {
          0% {
            transform: scale(0.2) rotate(0deg);
            opacity: 0;
          }
          40% {
            transform: scale(1.2) rotate(45deg);
            opacity: 1;
          }
          100% {
            transform: scale(0.4) rotate(90deg);
            opacity: 0;
          }
        }

        /* Letter sliding smoothly out of the envelope pocket */
        @keyframes letterPhysicalSlide {
          0% {
            transform: translateY(0px) scale(1);
            opacity: 0.95;
          }
          40% {
            transform: translateY(-75px) scale(1.005);
            opacity: 1;
          }
          55% {
            transform: translateY(-78px) scale(1.01);
            opacity: 1;
          }
          100% {
            transform: translateY(-195px) scale(1.015);
            opacity: 1;
          }
        }

        @media (min-width: 640px) {
          @keyframes letterPhysicalSlide {
            0% {
              transform: translateY(0px) scale(1);
              opacity: 0.95;
            }
            40% {
              transform: translateY(-90px) scale(1.005);
              opacity: 1;
            }
            55% {
              transform: translateY(-93px) scale(1.01);
              opacity: 1;
            }
            100% {
              transform: translateY(-225px) scale(1.015);
              opacity: 1;
            }
          }
        }

        @media (min-width: 768px) {
          @keyframes letterPhysicalSlide {
            0% {
              transform: translateY(0px) scale(1);
              opacity: 0.95;
            }
            40% {
              transform: translateY(-100px) scale(1.005);
              opacity: 1;
            }
            55% {
              transform: translateY(-104px) scale(1.01);
              opacity: 1;
            }
            100% {
              transform: translateY(-250px) scale(1.015);
              opacity: 1;
            }
          }
        }

        @media (prefers-reduced-motion: reduce) {
          @keyframes letterPhysicalSlide {
            0% {
              transform: translateY(0px);
            }
            100% {
              transform: translateY(-140px);
            }
          }
          .animate-[cinematicPetalDrift_2.2s_cubic-bezier(0.2,0.8,0.2,1)_forwards],
          .animate-[shardTopLeft_0.5s_cubic-bezier(0.2,0.8,0.2,1)_forwards],
          .animate-[shardBottomLeft_0.5s_cubic-bezier(0.2,0.8,0.2,1)_forwards],
          .animate-[shardRight_0.5s_cubic-bezier(0.2,0.8,0.2,1)_forwards] {
            animation: none !important;
            opacity: 0 !important;
          }
        }
      `}</style>
    </div>
  );
};
