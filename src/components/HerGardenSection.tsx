import React, { useState, useEffect } from 'react';
import {
  Flower2,
  Sparkles,
  RotateCcw,
  Compass,
  Play,
  Maximize2,
  Minimize2,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { paperFlipAudio } from '../services/paperSound';

interface HerGardenSectionProps {
  onNextPage: () => void;
  onPrevPage: () => void;
}

type GardenMode = 'reel' | 'garden';

const ScrapbookGoldDivider: React.FC<{ label?: string }> = ({ label }) => (
  <div className="flex items-center justify-center gap-3 my-2" aria-hidden={!label}>
    <span className="h-px w-10 sm:w-16 bg-gradient-to-r from-transparent to-[#C7A66A]/60" />
    {label ? (
      <span className="font-letter italic text-xs sm:text-sm text-[#9A7866]">{label}</span>
    ) : (
      <span className="text-xs text-[#C7A66A]">✦</span>
    )}
    <span className="h-px w-10 sm:w-16 bg-gradient-to-l from-transparent to-[#C7A66A]/60" />
  </div>
);

export const HerGardenSection: React.FC<HerGardenSectionProps> = ({
  onNextPage,
  onPrevPage,
}) => {
  const [isVisible, setIsVisible] = useState(false);
  const [mode, setMode] = useState<GardenMode>('reel');
  const [replayCount, setReplayCount] = useState(0);
  const [isExpanded, setIsExpanded] = useState(false);

  useEffect(() => {
    try {
      paperFlipAudio.play('next');
    } catch {
      // safe fallback
    }
    const frame = requestAnimationFrame(() => setIsVisible(true));
    return () => cancelAnimationFrame(frame);
  }, []);

  useEffect(() => {
    if (!isExpanded) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsExpanded(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isExpanded]);

  const iframeSrc = (() => {
    const qs = new URLSearchParams({ v: String(replayCount) });
    if (typeof window !== 'undefined') {
      const parentQs = new URLSearchParams(window.location.search);
      if (parentQs.has('q')) qs.set('q', parentQs.get('q') || 'low');
      if (parentQs.has('render')) qs.set('render', parentQs.get('render') || '');
    }
    return mode === 'garden'
      ? `/her-garden/index.html?${qs.toString()}#garden`
      : `/her-garden/index.html?${qs.toString()}`;
  })();

  const handleModeChange = (nextMode: GardenMode) => {
    setMode(nextMode);
    setReplayCount((c) => c + 1);
  };

  const handleReplay = () => {
    setMode('reel');
    setReplayCount((c) => c + 1);
  };

  return (
    <section
      id="her-garden-section"
      className="py-12 sm:py-16 px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto relative z-20 scroll-mt-20"
      aria-label="Chapter 7: For Ekta — A Garden That Never Wilts"
    >
      {/* Opening Header */}
      <header
        className={`text-center max-w-2xl mx-auto mb-10 sm:mb-12 transition-all duration-700 ease-out ${
          isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
        }`}
      >
        <div className="flex items-center justify-center gap-3 mb-2.5">
          <span className="h-px w-10 sm:w-14 bg-gradient-to-r from-transparent to-[#C7A66A]/60" />
          <span className="flex items-center gap-2 font-editorial text-lg sm:text-2xl text-[#693D50] tracking-wide">
            <Flower2 className="w-4 h-4 text-[#C7A66A] shrink-0" aria-hidden="true" />
            <span>Chapter 07 · A Living Gift ♡</span>
          </span>
          <span className="h-px w-10 sm:w-14 bg-gradient-to-l from-transparent to-[#C7A66A]/60" />
        </div>

        <h1 className="font-editorial text-3xl sm:text-4xl lg:text-[2.75rem] text-[#693D50] font-normal leading-tight text-balance">
          A Garden That Never Wilts.
        </h1>

        <p className="mt-3 text-sm sm:text-base md:text-lg text-[#9A7866] font-letter italic leading-relaxed max-w-xl mx-auto text-balance">
          Because real flowers fade too soon — here is a sunlit meadow of roses, lilies, parijat, and fireflies coded just for you, Ekta.
        </p>

        <div className="mt-4">
          <ScrapbookGoldDivider />
        </div>
      </header>

      {/* Main Stationery Frame Hosting the 3D Garden */}
      <div
        className={`w-full max-w-3xl mx-auto transition-all duration-700 delay-100 ease-out ${
          isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-5'
        }`}
      >
        <div className="relative py-2 rounded-3xl">
          <div
            className="absolute -inset-1.5 sm:-inset-2.5 bg-gradient-to-r from-[#D8B4C0]/50 via-[#E8CBD4]/30 to-[#FAF0F4]/40 rounded-[28px] sm:rounded-[34px] shadow-[0_18px_45px_rgba(90,53,69,0.14)] -z-10"
            aria-hidden="true"
          />

          <div className="w-full vintage-parchment-paper rounded-3xl p-4 sm:p-7 md:p-8 relative overflow-hidden shadow-inner">
            {/* Control Strip */}
            <div className="mb-5 pb-4 border-b border-[#C7A66A]/20 flex flex-wrap items-center justify-between gap-3">
              <div className="inline-flex items-center p-1 rounded-xl bg-[#F8F0E5] border border-[#C7A66A]/25">
                <button
                  type="button"
                  onClick={() => handleModeChange('reel')}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs sm:text-sm font-medium transition-all cursor-pointer ${
                    mode === 'reel'
                      ? 'bg-[#693D50] text-[#FFF8ED] shadow-xs'
                      : 'text-[#693D50] hover:bg-[#FFFDF9]/70'
                  }`}
                  aria-pressed={mode === 'reel'}
                >
                  <Play className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Watch the Reel</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleModeChange('garden')}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs sm:text-sm font-medium transition-all cursor-pointer ${
                    mode === 'garden'
                      ? 'bg-[#693D50] text-[#FFF8ED] shadow-xs'
                      : 'text-[#693D50] hover:bg-[#FFFDF9]/70'
                  }`}
                  aria-pressed={mode === 'garden'}
                >
                  <Compass className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Walk the Garden</span>
                </button>
              </div>

              <div className="flex items-center gap-2">
                {mode === 'reel' && (
                  <button
                    type="button"
                    onClick={handleReplay}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[#C7A66A]/35 bg-[#FFFDF9] hover:bg-[#F8F0E5] text-[#693D50] text-xs font-medium transition-colors cursor-pointer"
                    aria-label="Replay 20-second flower reel"
                  >
                    <RotateCcw className="w-3.5 h-3.5 text-[#C7A66A]" aria-hidden="true" />
                    <span>Replay</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => setIsExpanded((prev) => !prev)}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[#C7A66A]/35 bg-[#FFFDF9] hover:bg-[#F8F0E5] text-[#693D50] text-xs font-medium transition-colors cursor-pointer"
                  aria-label={isExpanded ? 'Exit full view' : 'Expand garden view'}
                >
                  {isExpanded ? (
                    <>
                      <Minimize2 className="w-3.5 h-3.5 text-[#C7A66A]" aria-hidden="true" />
                      <span>Close Full View</span>
                    </>
                  ) : (
                    <>
                      <Maximize2 className="w-3.5 h-3.5 text-[#C7A66A]" aria-hidden="true" />
                      <span>Full View</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* 3D Garden Viewport (Normal vs Expanded Theater Overlay) */}
            <div
              className={
                isExpanded
                  ? 'fixed inset-0 z-50 bg-[#0d0912]/95 backdrop-blur-md flex flex-col items-center justify-center p-3 sm:p-6'
                  : 'relative flex justify-center'
              }
            >
              {isExpanded && (
                <div className="w-full max-w-4xl flex items-center justify-between gap-3 mb-3 px-2 text-[#FFF8ED]">
                  <div className="flex items-center gap-2 font-editorial text-base sm:text-lg">
                    <Sparkles className="w-4 h-4 text-[#C7A66A]" aria-hidden="true" />
                    <span>For Ekta — A Garden That Never Wilts</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleModeChange(mode === 'reel' ? 'garden' : 'reel')}
                      className="px-3 py-1.5 rounded-lg bg-white/15 hover:bg-white/25 text-xs font-medium cursor-pointer transition-colors"
                    >
                      {mode === 'reel' ? 'Walk the Garden' : 'Watch the Reel'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setIsExpanded(false)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#C7A66A] text-[#1d1116] text-xs font-semibold cursor-pointer"
                    >
                      <Minimize2 className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Done</span>
                    </button>
                  </div>
                </div>
              )}

              <div
                className={`relative overflow-hidden rounded-2xl border border-[#C7A66A]/35 bg-[#120d16] shadow-[0_14px_40px_rgba(43,29,36,0.28)] ${
                  isExpanded
                    ? mode === 'reel'
                      ? 'w-full max-w-[460px] h-[85dvh]'
                      : 'w-full max-w-5xl h-[85dvh]'
                    : mode === 'reel'
                    ? 'w-full max-w-[420px] aspect-[9/16] max-h-[76vh]'
                    : 'w-full h-[64vh] min-h-[440px] max-h-[680px]'
                }`}
              >
                <iframe
                  key={`${mode}-${replayCount}`}
                  src={iframeSrc}
                  title="For Ekta — A Garden That Never Wilts"
                  data-testid="her-garden-iframe"
                  className="w-full h-full border-0 block"
                  allow="autoplay; fullscreen"
                />
              </div>
            </div>

            {/* Quiet Guidance Line */}
            <div className="mt-4 pt-3 border-t border-[#C7A66A]/15 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#9A7866]">
              <span className="font-letter italic text-center sm:text-left">
                {mode === 'reel'
                  ? 'Golden hour to starlit fireflies — blooms shift into glowing night twins as evening falls ♡'
                  : 'Scroll or drag to wander the sunlit meadow, and tap any flower to hear it chime ♡'}
              </span>
              <span className="font-handwriting text-lg text-[#A64D68] shrink-0">
                Forever, Ekta ♡
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Chapter Navigation Bar */}
      <nav
        aria-label="Chapter navigation"
        className="mt-12 sm:mt-16 pt-8 border-t border-[#C7A66A]/25 flex flex-col sm:flex-row items-center justify-between gap-4"
      >
        <button
          type="button"
          onClick={onPrevPage}
          className="inline-flex items-center gap-2 min-h-[44px] px-5 py-2.5 rounded-xl border border-[#C7A66A]/40 hover:border-[#C7A66A] text-[#693D50] bg-[#FFFDF9] hover:bg-[#F8F0E5] text-xs sm:text-sm font-medium transition-all shadow-2xs cursor-pointer whitespace-nowrap shrink-0"
          aria-label="Return to A Little Prayer, A Lot of Love chapter"
        >
          <ChevronLeft className="w-4 h-4 text-[#693D50]" />
          <span>Previous: A Little Prayer ♡</span>
        </button>

        <div className="text-xs text-[#9A7866] font-editorial uppercase tracking-wider font-medium text-center">
          Chapter 07 of 08 · A Garden for Ekta ♡
        </div>

        <button
          type="button"
          onClick={onNextPage}
          className="inline-flex items-center gap-2 min-h-[44px] px-6 py-2.5 rounded-xl bg-[#693D50] hover:bg-[#573142] text-[#FFF8ED] text-xs sm:text-sm font-medium shadow-sm hover:shadow-md transition-all border border-[#C7A66A]/30 cursor-pointer whitespace-nowrap shrink-0"
          aria-label="Continue to Questions chapter"
        >
          <span>Next: Questions ♡</span>
          <ChevronRight className="w-4 h-4 text-[#FFF8ED]" />
        </button>
      </nav>
    </section>
  );
};
