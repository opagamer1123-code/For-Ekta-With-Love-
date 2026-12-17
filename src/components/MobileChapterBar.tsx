import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, Volume2, VolumeX, BookOpen, X, Music } from 'lucide-react';
import { AppPage } from '../App';
import { romanticAudio, TRACK_INFO } from '../services/soundtrack';

interface MobileChapterBarProps {
  currentPage: AppPage;
  onNavigate: (page: AppPage) => void;
}

const CHAPTER_CONFIG: Array<{ key: AppPage; index: number; title: string; subtitle: string }> = [
  { key: 'home', index: 1, title: 'A Story for Ekta', subtitle: 'The 10-Year Confession' },
  { key: 'letter', index: 2, title: 'My Letter', subtitle: 'Words from the Heart' },
  { key: 'notes', index: 3, title: 'Moments in Motion ♡', subtitle: 'Video Memories' },
  { key: 'no-one-else', index: 4, title: 'No One Else ♡', subtitle: 'Deepest Feelings' },
  { key: 'start-over', index: 5, title: "Let's Start Over ♡", subtitle: 'A New Beginning' },
  { key: 'triund-prayer', index: 6, title: 'A Little Prayer ♡', subtitle: 'Triund & Hanuman Dada' },
  { key: 'her-garden', index: 7, title: 'Her Garden ♡', subtitle: 'A Garden That Never Wilts' },
  { key: 'questions', index: 8, title: 'Questions', subtitle: 'Her Answer' },
];

export const MobileChapterBar: React.FC<MobileChapterBarProps> = ({
  currentPage,
  onNavigate,
}) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isPlayingAudio, setIsPlayingAudio] = useState(() => romanticAudio.getIsPlaying());

  // Listen to soundtrack playback state
  React.useEffect(() => {
    return romanticAudio.subscribe((playing) => {
      setIsPlayingAudio(playing);
    });
  }, []);

  const currentIndex = CHAPTER_CONFIG.findIndex((c) => c.key === currentPage);
  const currentChapter = CHAPTER_CONFIG[currentIndex] || CHAPTER_CONFIG[0];

  const handlePrev = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (currentIndex > 0) {
      onNavigate(CHAPTER_CONFIG[currentIndex - 1].key);
    }
  };

  const handleNext = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (currentIndex < CHAPTER_CONFIG.length - 1) {
      onNavigate(CHAPTER_CONFIG[currentIndex + 1].key);
    }
  };

  const handleSelectChapter = (page: AppPage) => {
    onNavigate(page);
    setIsMenuOpen(false);
  };

  const toggleMusic = (e: React.MouseEvent) => {
    e.stopPropagation();
    romanticAudio.toggle();
  };

  return (
    <>
      {/* Slim, Elegant Floating Navigation Bar (Universal across Desktop & Mobile) */}
      <header
        className="mobile-chapter-nav sticky top-0 z-40 w-full px-3 sm:px-4 py-2 sm:py-3 pointer-events-none transition-all duration-300"
        style={{ paddingTop: 'max(0.6rem, env(safe-area-inset-top, 0px))' }}
      >
        <nav
          className="w-full max-w-xl md:max-w-2xl mx-auto flex items-center justify-between gap-2 px-3 py-2 rounded-2xl bg-[#FFF8ED]/88 backdrop-blur-md border border-[#C7A66A]/25 shadow-[0_8px_30px_rgba(105,61,80,0.06)] pointer-events-auto transition-all"
          aria-label="Story Chapter Navigation"
        >
          {/* Previous Chapter Control */}
          <button
            type="button"
            onClick={handlePrev}
            disabled={currentIndex === 0}
            className={`w-8 h-8 sm:w-9 sm:h-9 rounded-xl flex items-center justify-center transition-all ${
              currentIndex === 0
                ? 'opacity-25 cursor-not-allowed text-[#9A7866]'
                : 'text-[#693D50] hover:text-[#C7A66A] hover:bg-[#F8F0E5] active:scale-95 cursor-pointer'
            }`}
            aria-label="Previous chapter"
            title="Previous chapter"
          >
            <ChevronLeft className="w-4 h-4 sm:w-5 sm:h-5" />
          </button>

          {/* Center: Chapter Info & Tap-to-Open Menu */}
          <button
            type="button"
            onClick={() => setIsMenuOpen(true)}
            className="flex-1 flex flex-col items-center justify-center px-2 py-0.5 rounded-xl hover:bg-[#F8F0E5]/60 transition-colors cursor-pointer min-w-0 group"
            aria-label="Open chapter index menu"
            title="View all chapters"
          >
            {/* Top row: Tracked Chapter Index & Refined Book Icon */}
            <div className="flex items-center gap-1.5 text-[9px] sm:text-[10px] uppercase tracking-widest text-[#9A7866] font-medium leading-none">
              <span>Chapter {currentChapter.index} of {CHAPTER_CONFIG.length}</span>
              <BookOpen className="w-3 h-3 text-[#C7A66A] group-hover:scale-110 transition-transform" />
            </div>

            {/* Bottom row: Chapter Title in Editorial Serif */}
            <div className="font-editorial text-sm sm:text-base font-medium text-[#693D50] truncate max-w-full leading-tight mt-0.5">
              {currentChapter.title}
            </div>

            {/* Small Refined 6-Step Progress Indicator */}
            <div className="flex items-center gap-1 mt-1" aria-hidden="true">
              {CHAPTER_CONFIG.map((chap, i) => (
                <span
                  key={chap.key}
                  className={`h-0.5 rounded-full transition-all duration-300 ${
                    i === currentIndex
                      ? 'w-5 bg-[#C7A66A]'
                      : i < currentIndex
                      ? 'w-2 bg-[#D99AA5]/80'
                      : 'w-2 bg-[#9A7866]/20'
                  }`}
                />
              ))}
            </div>
          </button>

          {/* Right Action Cluster: Music Soundtrack & Next Chapter */}
          <div className="flex items-center gap-1 shrink-0">
            {/* Subtle Sound Control */}
            <button
              type="button"
              onClick={toggleMusic}
              className={`w-8 h-8 sm:w-9 sm:h-9 rounded-xl flex items-center justify-center transition-all cursor-pointer ${
                isPlayingAudio
                  ? 'text-[#C7A66A] bg-[#F8F0E5] hover:bg-[#F4DDE1]'
                  : 'text-[#9A7866] hover:text-[#693D50] hover:bg-[#F8F0E5]/60'
              }`}
              aria-label={isPlayingAudio ? `Pause soundtrack (${TRACK_INFO.title})` : `Play soundtrack (${TRACK_INFO.title})`}
              title={isPlayingAudio ? 'Pause soundtrack' : 'Play soundtrack'}
            >
              {isPlayingAudio ? (
                <Volume2 className="w-4 h-4 text-[#C7A66A]" />
              ) : (
                <VolumeX className="w-4 h-4 opacity-60" />
              )}
            </button>

            {/* Next Chapter Control */}
            <button
              type="button"
              onClick={handleNext}
              disabled={currentIndex === CHAPTER_CONFIG.length - 1}
              className={`w-8 h-8 sm:w-9 sm:h-9 rounded-xl flex items-center justify-center transition-all ${
                currentIndex === CHAPTER_CONFIG.length - 1
                  ? 'opacity-25 cursor-not-allowed text-[#9A7866]'
                  : 'text-[#693D50] hover:text-[#C7A66A] hover:bg-[#F8F0E5] active:scale-95 cursor-pointer'
              }`}
              aria-label="Next chapter"
              title="Next chapter"
            >
              <ChevronRight className="w-4 h-4 sm:w-5 sm:h-5" />
            </button>
          </div>
        </nav>
      </header>

      {/* Chapter Drawer Modal (Editorial Wedding Stationery Program Card) */}
      {isMenuOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Story Chapters Directory"
          onClick={() => setIsMenuOpen(false)}
          className="fixed inset-0 z-50 bg-[#2B1D24]/40 backdrop-blur-xs flex flex-col justify-end sm:justify-center p-0 sm:p-4 animate-in fade-in duration-200"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md mx-auto bg-[#FFFDF9] rounded-t-3xl sm:rounded-2xl border border-[#C7A66A]/30 shadow-2xl p-5 sm:p-6 space-y-4 max-h-[85dvh] overflow-y-auto animate-in slide-in-from-bottom-4 duration-300"
            style={{ paddingBottom: 'max(1.5rem, env(safe-area-inset-bottom, 0px))' }}
          >
            {/* Header */}
            <div className="flex items-center justify-between pb-3 border-b border-[#C7A66A]/20">
              <div className="flex items-center gap-2">
                <span className="text-xs text-[#C7A66A]">✦</span>
                <h3 className="font-editorial text-lg font-medium text-[#693D50]">
                  Chapters Written for Ekta
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsMenuOpen(false)}
                className="w-7 h-7 rounded-lg flex items-center justify-center text-[#9A7866] hover:text-[#693D50] hover:bg-[#F8F0E5] transition-colors cursor-pointer"
                aria-label="Close menu"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Chapter List */}
            <div className="space-y-1.5">
              {CHAPTER_CONFIG.map((chap) => {
                const isSelected = chap.key === currentPage;
                return (
                  <button
                    key={chap.key}
                    type="button"
                    onClick={() => handleSelectChapter(chap.key)}
                    className={`w-full text-left p-3 rounded-xl flex items-center justify-between gap-3 transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-[#F8F0E5] border border-[#C7A66A]/45 shadow-2xs'
                        : 'bg-[#FFF8ED]/50 hover:bg-[#F8F0E5]/60 border border-transparent'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span
                        className={`w-6 h-6 rounded-md flex items-center justify-center text-xs font-editorial font-medium ${
                          isSelected
                            ? 'bg-[#693D50] text-[#FFF8ED]'
                            : 'bg-[#F4DDE1] text-[#693D50]'
                        }`}
                      >
                        0{chap.index}
                      </span>
                      <div className="truncate">
                        <span
                          className={`block font-editorial text-base leading-snug ${
                            isSelected ? 'font-semibold text-[#693D50]' : 'font-normal text-[#693D50]/90'
                          }`}
                        >
                          {chap.title}
                        </span>
                        <span className="block text-xs text-[#9A7866] font-letter italic truncate">
                          {chap.subtitle}
                        </span>
                      </div>
                    </div>

                    {isSelected && (
                      <span className="text-[10px] font-editorial uppercase tracking-wider text-[#C7A66A] shrink-0 font-medium px-2 py-0.5 rounded-full bg-[#FFFDF9] border border-[#C7A66A]/30">
                        Current
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Audio Soundtrack Info in Drawer */}
            <div className="pt-3 border-t border-[#C7A66A]/20 flex items-center justify-between text-xs text-[#9A7866]">
              <div className="flex items-center gap-2">
                <Music className="w-3.5 h-3.5 text-[#C7A66A]" />
                <span className="font-letter italic">{TRACK_INFO.fullLabel}</span>
              </div>
              <button
                type="button"
                onClick={toggleMusic}
                className="font-medium text-[#693D50] hover:text-[#C7A66A] transition-colors cursor-pointer"
              >
                {isPlayingAudio ? 'Pause Music' : 'Play Music'}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
