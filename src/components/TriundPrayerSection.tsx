import React, { useState, useEffect, useRef } from 'react';
import { Feather, Scroll, Heart, ChevronLeft, ChevronRight, Lock } from 'lucide-react';
import { paperFlipAudio } from '../services/paperSound';
import { TriundMediaData, fetchTriundMedia } from '../services/triundMedia';
import { TriundVideoPlayer } from './TriundVideoPlayer';
import { TriundPdfViewer } from './TriundPdfViewer';

interface TriundPrayerSectionProps {
  onNextPage: () => void;
  onPrevPage: () => void;
  onOpenAdminUpload: () => void;
  mediaRefreshKey?: number;
}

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

export const TriundPrayerSection: React.FC<TriundPrayerSectionProps> = ({
  onNextPage,
  onPrevPage,
  onOpenAdminUpload,
  mediaRefreshKey = 0,
}) => {
  const [isVisible, setIsVisible] = useState(false);
  const [isLoadingMedia, setIsLoadingMedia] = useState(true);
  const [hasVideo, setHasVideo] = useState(false);
  const [media, setMedia] = useState<TriundMediaData>({
    videoUrl: null,
    thumbnailUrl: null,
    caption: '',
    updatedAt: null,
  });

  const letterSectionRef = useRef<HTMLElement | null>(null);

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
    let active = true;
    setIsLoadingMedia(true);
    fetchTriundMedia().then((res) => {
      if (!active) return;
      setHasVideo(res.hasVideo);
      setMedia(res.media);
      setIsLoadingMedia(false);
    });
    return () => {
      active = false;
    };
  }, [mediaRefreshKey]);

  const scrollToLetter = () => {
    letterSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <section
      id="triund-prayer-section"
      className="py-12 sm:py-16 px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto relative z-20 scroll-mt-20"
      aria-label="Chapter 6: Triund, Himachal Pradesh — A Little Prayer, A Lot of Love"
    >
      {/* ===================================================================== */}
      {/* SECTION 1: OPENING — EXACT "My Letter for Ekta ♡" RIBBON & HEADER     */}
      {/* ===================================================================== */}
      <header
        className={`text-center max-w-2xl mx-auto mb-10 sm:mb-14 transition-all duration-700 ease-out ${
          isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
        }`}
      >
        {/* Editorial Ribbon Header Matching LoveLetter.tsx */}
        <div className="flex items-center justify-center gap-3 mb-2.5">
          <span className="h-px w-10 sm:w-14 bg-gradient-to-r from-transparent to-[#C7A66A]/60" />
          <span className="flex items-center gap-2 font-editorial text-lg sm:text-2xl text-[#693D50] tracking-wide">
            <Feather className="w-4 h-4 text-[#C7A66A] shrink-0" aria-hidden="true" />
            <span>Chapter 06 · Triund, Himachal Pradesh ♡</span>
          </span>
          <span className="h-px w-10 sm:w-14 bg-gradient-to-l from-transparent to-[#C7A66A]/60" />
        </div>

        <h1 className="font-editorial text-3xl sm:text-4xl lg:text-[2.75rem] text-[#693D50] font-normal leading-tight text-balance">
          A Little Prayer, A Lot of Love.
        </h1>

        <p className="mt-3 text-sm sm:text-base md:text-lg text-[#9A7866] font-letter italic leading-relaxed max-w-xl mx-auto text-balance">
          Ekta, there is something special I want to share with you. Something I carried in my heart all the way to the mountains.
        </p>

        <div className="mt-4">
          <ScrapbookGoldDivider />
        </div>
      </header>

      <div className="space-y-14 sm:space-y-20">
        {/* =================================================================== */}
        {/* SECTION 2: VIDEO SECTION (BEFORE PDF) IN VINTAGE SCRAPBOOK CARD     */}
        {/* =================================================================== */}
        <section
          id="triund-video-section"
          aria-labelledby="triund-video-heading"
          className={`w-full max-w-3xl mx-auto transition-all duration-700 delay-100 ease-out ${
            isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-5'
          }`}
        >
          {/* Vintage Hardcover Book & Parchment Card Matching PageTurnBook.tsx */}
          <div className="relative py-2 rounded-3xl">
            <div
              className="absolute -inset-1.5 sm:-inset-2.5 bg-gradient-to-r from-[#D8B4C0]/50 via-[#E8CBD4]/30 to-[#FAF0F4]/40 rounded-[28px] sm:rounded-[34px] shadow-[0_18px_45px_rgba(90,53,69,0.14)] -z-10"
              aria-hidden="true"
            />

            {/* Corner Botanical Rose Flourishes */}
            <div
              className="absolute top-5 left-5 w-10 h-10 opacity-30 text-[#A64D68] pointer-events-none z-20"
              aria-hidden="true"
            >
              <svg viewBox="0 0 40 40" fill="currentColor">
                <path d="M5,5 Q20,6 20,20 Q6,20 5,5 Z" />
                <path d="M12,5 Q25,12 20,25 Q10,18 12,5 Z" opacity="0.6" />
              </svg>
            </div>
            <div
              className="absolute top-5 right-5 w-10 h-10 opacity-30 text-[#A64D68] scale-x-[-1] pointer-events-none z-20"
              aria-hidden="true"
            >
              <svg viewBox="0 0 40 40" fill="currentColor">
                <path d="M5,5 Q20,6 20,20 Q6,20 5,5 Z" />
                <path d="M12,5 Q25,12 20,25 Q10,18 12,5 Z" opacity="0.6" />
              </svg>
            </div>

            <div className="w-full vintage-parchment-paper rounded-3xl p-5 sm:p-8 md:p-10 relative overflow-hidden shadow-inner">
              {/* Stationery Card Header Matching PageTurnBook.tsx */}
              <div className="mb-6 pb-3 sm:pb-4 border-b border-[#C7A66A]/20 flex flex-col gap-1 relative z-10">
                <div className="flex items-center justify-between gap-3 mb-1">
                  <span className="font-editorial text-lg sm:text-xl text-[#693D50] tracking-wide inline-flex items-center gap-2 font-medium">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#C7A66A]" aria-hidden="true" />
                    Part I · The Journey
                  </span>
                  <span className="text-xs font-editorial italic text-[#9A7866]">
                    Triund Hanuman Temple
                  </span>
                </div>

                <h2
                  id="triund-video-heading"
                  className="font-editorial text-2xl sm:text-3xl text-[#693D50] font-normal tracking-tight text-balance"
                >
                  A Prayer I Carried All the Way to You.
                </h2>

                <p className="font-letter italic text-xs sm:text-sm text-[#9A7866]">
                  My visit to Lord Hanuman at Triund and the moment I placed this letter at his feet.
                </p>
              </div>

              {/* Vintage Scrapbook Video Player */}
              <div className="relative z-10">
                <TriundVideoPlayer
                  media={media}
                  hasVideo={hasVideo}
                  isLoading={isLoadingMedia}
                  onScrollToLetter={scrollToLetter}
                />
              </div>

              {/* Quiet Stationery Footer Line + Discreet Admin Upload Trigger */}
              <div className="relative z-10 mt-4 pt-3 border-t border-[#C7A66A]/15 flex items-center justify-between gap-2 text-xs text-[#9A7866]">
                <span className="font-letter italic">
                  Triund, Himachal Pradesh · With devotion &amp; love ♡
                </span>
                <button
                  type="button"
                  onClick={onOpenAdminUpload}
                  className="inline-flex items-center gap-1.5 text-[#9A7866]/55 hover:text-[#693D50] transition-colors py-1 px-2 rounded-lg cursor-pointer whitespace-nowrap shrink-0"
                  aria-label="Admin media upload"
                  title="Owner video & caption upload"
                >
                  <Lock className="w-3 h-3" />
                  <span className="text-[11px]">Admin Upload</span>
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Delicate Romantic Scrapbook Transition */}
        <div className="py-1">
          <ScrapbookGoldDivider label="From the mountains, to your hands ♡" />
        </div>

        {/* =================================================================== */}
        {/* SECTION 3: PDF SECTION — MY PRAYER TO HANUMAN DADA                  */}
        {/* Replicates the existing five-page letter interface                  */}
        {/* =================================================================== */}
        <section
          ref={letterSectionRef}
          id="triund-letter-section"
          aria-labelledby="triund-letter-heading"
          className="scroll-mt-10"
        >
          {/* Editorial Ribbon Header Matching LoveLetter.tsx */}
          <div className="text-center max-w-2xl mx-auto mb-7 sm:mb-8">
            <div className="flex items-center justify-center gap-3 mb-2.5">
              <span className="h-px w-10 sm:w-14 bg-gradient-to-r from-transparent to-[#C7A66A]/60" />
              <span className="flex items-center gap-2 font-editorial text-lg sm:text-2xl text-[#693D50] tracking-wide">
                <Scroll className="w-4 h-4 text-[#C7A66A] shrink-0" aria-hidden="true" />
                <span>My Prayer to Hanuman Dada ♡</span>
              </span>
              <span className="h-px w-10 sm:w-14 bg-gradient-to-l from-transparent to-[#C7A66A]/60" />
            </div>

            <h2
              id="triund-letter-heading"
              className="font-editorial text-2xl sm:text-3xl md:text-4xl text-[#693D50] font-normal leading-tight text-balance"
            >
              Now, There Is Something I Want You to Read.
            </h2>

            <p className="mt-3 text-sm sm:text-base text-[#9A7866] font-letter italic leading-relaxed max-w-xl mx-auto text-balance">
              I carried these words in my heart, and I took them to Hanuman Dada. Now, Ekta, I want you to read what I wished to express through my prayer.
            </p>
          </div>

          {/* Built-in Original PDF Viewer styled like My Letter's Vintage Book */}
          <TriundPdfViewer />
        </section>

        {/* =================================================================== */}
        {/* SECTION 4: CLOSING MESSAGE IN MATCHING VINTAGE LETTER SHEET         */}
        {/* =================================================================== */}
        <section
          id="triund-final-message"
          aria-labelledby="triund-final-heading"
          className="w-full max-w-3xl mx-auto"
        >
          <div className="relative py-2 rounded-3xl">
            <div
              className="absolute -inset-1.5 sm:-inset-2.5 bg-gradient-to-r from-[#D8B4C0]/50 via-[#E8CBD4]/30 to-[#FAF0F4]/40 rounded-[28px] sm:rounded-[34px] shadow-[0_18px_45px_rgba(90,53,69,0.14)] -z-10"
              aria-hidden="true"
            />

            <div className="relative vintage-parchment-paper rounded-3xl px-6 py-10 sm:px-12 sm:py-12 overflow-hidden text-center shadow-inner">
              {/* Delicate Inner Champagne Gold Border */}
              <div
                className="absolute inset-3 sm:inset-4 rounded-2xl border border-[#C7A66A]/25 pointer-events-none"
                aria-hidden="true"
              />

              {/* Corner Botanical Flourishes */}
              <div
                className="absolute top-4 left-5 w-9 h-9 opacity-25 text-[#A64D68] pointer-events-none"
                aria-hidden="true"
              >
                <svg viewBox="0 0 40 40" fill="currentColor">
                  <path d="M5,5 Q20,6 20,20 Q6,20 5,5 Z" />
                  <path d="M12,5 Q25,12 20,25 Q10,18 12,5 Z" opacity="0.6" />
                </svg>
              </div>
              <div
                className="absolute top-4 right-5 w-9 h-9 opacity-25 text-[#A64D68] scale-x-[-1] pointer-events-none"
                aria-hidden="true"
              >
                <svg viewBox="0 0 40 40" fill="currentColor">
                  <path d="M5,5 Q20,6 20,20 Q6,20 5,5 Z" />
                  <path d="M12,5 Q25,12 20,25 Q10,18 12,5 Z" opacity="0.6" />
                </svg>
              </div>

              <div className="relative z-10 max-w-2xl mx-auto">
                <div className="inline-flex items-center justify-center gap-2 mb-3 text-xs font-editorial uppercase tracking-[0.2em] text-[#9A7866]">
                  <Heart className="w-3.5 h-3.5 text-[#A64D68] fill-[#F4DDE1]" aria-hidden="true" />
                  <span>With All My Heart</span>
                  <Heart className="w-3.5 h-3.5 text-[#A64D68] fill-[#F4DDE1]" aria-hidden="true" />
                </div>

                <h2
                  id="triund-final-heading"
                  className="font-editorial text-2xl sm:text-3xl md:text-4xl text-[#693D50] font-normal leading-snug text-balance"
                >
                  And That&apos;s How Much You Mean to Me, Ekta.
                </h2>

                <div className="my-5">
                  <ScrapbookGoldDivider />
                </div>

                <div className="space-y-5 font-letter text-base sm:text-lg md:text-[1.15rem] text-[#3D1A24] leading-relaxed sm:leading-[1.9]">
                  <p>
                    Some feelings are difficult to explain. Some wishes are too precious to simply say aloud. So I carried them with me, placed them before Hanuman Dada, and now I want you to see and read them.
                  </p>
                  <p className="font-semibold text-[#693D50]">
                    I hope you understand just how special you are to me.{' '}
                    <span aria-label="heart">❤️</span>
                  </p>
                </div>

                <div className="mt-7 pt-5 border-t border-[#C7A66A]/20">
                  <span className="font-handwriting text-2xl sm:text-3xl text-[#A64D68] tracking-wide block">
                    Carried to Triund, written for you ♡
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* =================================================================== */}
        {/* CHAPTER NAVIGATION BAR (CONSISTENT WITH ALL CHAPTERS)               */}
        {/* =================================================================== */}
        <nav
          aria-label="Chapter navigation"
          className="pt-8 border-t border-[#C7A66A]/25 flex flex-col sm:flex-row items-center justify-between gap-4"
        >
          <button
            type="button"
            onClick={onPrevPage}
            className="inline-flex items-center gap-2 min-h-[44px] px-5 py-2.5 rounded-xl border border-[#C7A66A]/40 hover:border-[#C7A66A] text-[#693D50] bg-[#FFFDF9] hover:bg-[#F8F0E5] text-xs sm:text-sm font-medium transition-all shadow-2xs cursor-pointer whitespace-nowrap shrink-0"
            aria-label="Return to Let's Start Over chapter"
          >
            <ChevronLeft className="w-4 h-4 text-[#693D50]" />
            <span>Previous: Let&apos;s Start Over ♡</span>
          </button>

          <div className="text-xs text-[#9A7866] font-editorial uppercase tracking-wider font-medium text-center">
            Chapter 06 of 08 · Triund, Himachal Pradesh ♡
          </div>

          <button
            type="button"
            onClick={onNextPage}
            className="inline-flex items-center gap-2 min-h-[44px] px-6 py-2.5 rounded-xl bg-[#693D50] hover:bg-[#573142] text-[#FFF8ED] text-xs sm:text-sm font-medium shadow-sm hover:shadow-md transition-all border border-[#C7A66A]/30 cursor-pointer whitespace-nowrap shrink-0"
            aria-label="Continue to Her Garden chapter"
          >
            <span>Next: Her Garden ♡</span>
            <ChevronRight className="w-4 h-4 text-[#FFF8ED]" />
          </button>
        </nav>
      </div>
    </section>
  );
};
