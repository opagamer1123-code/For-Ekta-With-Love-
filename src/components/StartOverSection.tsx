import React, { useState, useEffect } from 'react';
import { Heart, ChevronLeft, ChevronRight } from 'lucide-react';
import { paperFlipAudio } from '../services/paperSound';

interface StartOverSectionProps {
  onNextPage: () => void;
  onPrevPage: () => void;
}

// Delicate SVG Pressed Botanical Corner Decoration matching Chapter 05 stationery language
const BotanicalCorner: React.FC<{ className?: string; flipped?: boolean }> = ({
  className = '',
  flipped = false,
}) => (
  <svg
    viewBox="0 0 80 80"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={`pointer-events-none select-none opacity-55 ${flipped ? '-scale-x-100' : ''} ${className}`}
    aria-hidden="true"
  >
    <path
      d="M10 70 C 20 40, 40 20, 70 10"
      stroke="#C7A66A"
      strokeWidth="1.1"
      strokeLinecap="round"
    />
    <path
      d="M25 50 C 18 42, 22 34, 30 36 C 35 37, 33 46, 25 50 Z"
      fill="#F4DDE1"
      stroke="#D99AA5"
      strokeWidth="0.8"
    />
    <path
      d="M45 32 C 40 22, 48 18, 54 22 C 58 25, 54 32, 45 32 Z"
      fill="#F4DDE1"
      stroke="#D99AA5"
      strokeWidth="0.8"
    />
    <circle cx="70" cy="10" r="2.2" fill="#C7A66A" />
    <circle cx="62" cy="18" r="1.4" fill="#D99AA5" />
    <circle cx="18" cy="62" r="1.4" fill="#D99AA5" />
  </svg>
);

const OrnamentalDivider: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg
    viewBox="0 0 120 20"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={`pointer-events-none select-none ${className}`}
    aria-hidden="true"
  >
    <path
      d="M4 10 H 46 M74 10 H 116"
      stroke="#C7A66A"
      strokeWidth="0.8"
      strokeLinecap="round"
      strokeOpacity="0.6"
    />
    <circle cx="60" cy="10" r="3.5" fill="#F4DDE1" stroke="#C7A66A" strokeWidth="0.8" />
    <circle cx="60" cy="10" r="1.2" fill="#693D50" />
    <circle cx="51" cy="10" r="1" fill="#C7A66A" />
    <circle cx="69" cy="10" r="1" fill="#C7A66A" />
  </svg>
);

const BODY_PARAGRAPHS: string[] = [
  "Ekta, I know it's been a few years since we last talked to each other. It's been so long that we barely know what's happening in each other's lives anymore. We don't know what has changed, who's still around, who's walked away, what we've been through, or how life has been treating us all these years.",
  "So much time has passed, and I'm sure we're not the same people we were back then. We've both grown, changed, experienced new things, made new memories, and probably gone through things that the other person knows absolutely nothing about.",
  "I know I'm reaching out after such a long time, almost like we're two people trying to reconnect after becoming strangers in each other's lives. I know we can't just pick up where we left off as if nothing has changed. There's so much we don't know about each other anymore, so much catching up to do, and so many years of life to talk about.",
  "But I genuinely feel that it's never too late to reconnect with someone. Maybe we can start with a simple conversation, talk about how life has been, share our stories, laugh about old memories, and create some new ones along the way.",
  "I don't want us to feel like we have to know everything about each other immediately. We can take our time, learn about the people we've become, understand what's changed, and slowly get familiar with each other's lives again.",
  "Maybe we're different people now, maybe our lives have taken completely different paths, but that doesn't mean we can't make an effort to know each other again.",
];

export const StartOverSection: React.FC<StartOverSectionProps> = ({
  onNextPage,
  onPrevPage,
}) => {
  const [isVisible, setIsVisible] = useState(false);

  // Subtle page turn audio on mount
  useEffect(() => {
    try {
      paperFlipAudio.play('next');
    } catch {
      // safe fallback
    }
    const frame = requestAnimationFrame(() => setIsVisible(true));
    return () => cancelAnimationFrame(frame);
  }, []);

  return (
    <section
      id="start-over-section"
      className="py-12 sm:py-20 px-3.5 sm:px-6 lg:px-8 max-w-4xl mx-auto relative z-20 w-full scroll-mt-20"
      aria-label="Chapter 5: Let's Start Over ♡"
    >
      {/* 1. Editorial Chapter Header */}
      <header
        className={`text-center max-w-2xl mx-auto mb-10 sm:mb-14 px-2 transition-all duration-700 ease-out ${
          isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
        }`}
      >
        <div className="inline-flex items-center gap-2.5 mb-2.5">
          <span className="h-px w-8 bg-gradient-to-r from-transparent to-[#C7A66A]/60" aria-hidden="true" />
          <span className="font-editorial text-sm sm:text-base uppercase tracking-widest text-[#9A7866] font-medium">
            Chapter 05 · A New Beginning
          </span>
          <span className="h-px w-8 bg-gradient-to-l from-transparent to-[#C7A66A]/60" aria-hidden="true" />
        </div>

        <h1 className="font-editorial text-3xl sm:text-4xl lg:text-5xl text-[#693D50] font-normal leading-tight tracking-tight text-balance">
          Let's Start Over ♡
        </h1>

        <p className="mt-3.5 sm:mt-4 text-sm sm:text-base md:text-lg text-[#9A7866] font-letter italic leading-relaxed max-w-xl mx-auto text-balance">
          “Not by trying to bring back the past, but by giving ourselves a chance to know the people we've become.”
        </p>

        <div className="mt-4 flex items-center justify-center">
          <OrnamentalDivider className="w-40 sm:w-52 h-auto" />
        </div>
      </header>

      {/* 2. Luxury Stationery Letter Sheet */}
      <article
        className={`relative bg-[#FFFDF9] rounded-[28px] sm:rounded-[34px] border border-[#C7A66A]/30 shadow-[0_20px_56px_rgba(105,61,80,0.06),0_4px_16px_rgba(199,166,106,0.08)] p-6 sm:p-10 md:p-14 overflow-hidden transition-all duration-700 delay-100 ease-out ${
          isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-5'
        }`}
        style={{
          backgroundImage:
            'radial-gradient(circle at 12% 10%, rgba(199, 166, 106, 0.05) 0%, transparent 42%), radial-gradient(circle at 88% 90%, rgba(244, 221, 225, 0.25) 0%, transparent 50%), linear-gradient(to bottom, #FFFDF9, #FFF9F1)',
        }}
      >
        {/* Subtle Botanical Corner Accents */}
        <BotanicalCorner className="absolute top-3 left-3 w-14 sm:w-20 h-auto" />
        <BotanicalCorner className="absolute top-3 right-3 w-14 sm:w-20 h-auto" flipped />
        <BotanicalCorner className="absolute bottom-3 left-3 w-14 sm:w-20 h-auto rotate-180" flipped />
        <BotanicalCorner className="absolute bottom-3 right-3 w-14 sm:w-20 h-auto rotate-180" />

        {/* Delicate Inner Champagne Gold Border */}
        <div
          className="absolute inset-3 sm:inset-4 rounded-[22px] sm:rounded-[28px] border border-[#C7A66A]/25 pointer-events-none"
          aria-hidden="true"
        />

        {/* Stationery Metadata Line */}
        <div className="relative z-10 flex items-center justify-between border-b border-[#C7A66A]/20 pb-3 mb-7 sm:mb-9 text-xs text-[#9A7866]">
          <div className="flex items-center gap-2">
            <span className="font-editorial font-semibold text-[#693D50] tracking-wider text-xs uppercase">
              Chapter 05
            </span>
            <span aria-hidden="true" className="text-[#C7A66A]">·</span>
            <span className="font-letter italic text-xs text-[#9A7866]">
              After All These Years
            </span>
          </div>

          <div className="flex items-center gap-1.5 text-[#9A7866] font-letter italic text-xs">
            <Heart className="w-3 h-3 fill-[#F4DDE1] text-[#D99AA5]" aria-hidden="true" />
            <span>For Ekta</span>
          </div>
        </div>

        {/* Letter Body — Verbatim Text with Comfortable Editorial Measure */}
        <div className="relative z-10 max-w-2xl mx-auto space-y-5 sm:space-y-6 text-[#3D1A24] font-letter text-base sm:text-lg md:text-[1.15rem] leading-relaxed sm:leading-[1.95]">
          {BODY_PARAGRAPHS.map((paragraph, idx) => (
            <p key={idx} className={idx === 0 ? 'first-letter:font-editorial first-letter:text-4xl sm:first-letter:text-5xl first-letter:text-[#693D50] first-letter:float-left first-letter:mr-2.5 first-letter:leading-[0.85] first-letter:pt-1' : ''}>
              {paragraph}
            </p>
          ))}
        </div>

        {/* Subtle Hairline Divider before Closing Promise */}
        <div className="relative z-10 my-8 sm:my-10 flex items-center justify-center gap-3 text-[#C7A66A]" aria-hidden="true">
          <span className="h-px w-16 sm:w-28 bg-gradient-to-r from-transparent via-[#C7A66A]/50 to-transparent" />
          <span className="text-xs text-[#C7A66A]">✦</span>
          <span className="h-px w-16 sm:w-28 bg-gradient-to-r from-transparent via-[#C7A66A]/50 to-transparent" />
        </div>

        {/* Highlighted Final Closing Paragraph */}
        <div className="relative z-10 max-w-2xl mx-auto rounded-2xl bg-[#F8F0E5]/70 border border-[#C7A66A]/35 px-6 py-7 sm:px-9 sm:py-9 text-center shadow-[0_10px_30px_rgba(105,61,80,0.04)]">
          <p className="font-letter font-semibold text-base sm:text-lg md:text-[1.22rem] text-[#693D50] leading-relaxed sm:leading-[1.85] text-balance">
            So, Ekta, let's start over, not by trying to bring back the past, but by giving ourselves a chance to know the people we've become. Let's get to know each other again, even if it means starting from the very beginning after all these years.{' '}
            <span aria-label="heart">❤️</span>
          </p>

          <div className="mt-6 pt-4 border-t border-[#C7A66A]/20">
            <span className="font-handwriting text-2xl sm:text-3xl text-[#693D50] tracking-wide block">
              From the very beginning, with all my heart ♡
            </span>
          </div>
        </div>
      </article>

      {/* 3. Chapter Navigation Bar (Previous / Next) */}
      <div className="mt-12 sm:mt-16 pt-8 border-t border-[#C7A66A]/25 flex flex-col sm:flex-row items-center justify-between gap-4">
        <button
          type="button"
          onClick={onPrevPage}
          className="inline-flex items-center gap-2 min-h-[44px] px-5 py-2.5 rounded-xl border border-[#C7A66A]/40 hover:border-[#C7A66A] text-[#693D50] bg-[#FFFDF9] hover:bg-[#F8F0E5] text-xs sm:text-sm font-medium transition-all shadow-2xs cursor-pointer whitespace-nowrap"
          aria-label="Return to There's No One Else in My Heart chapter"
        >
          <ChevronLeft className="w-4 h-4 text-[#693D50]" />
          <span>Previous: There's No One Else</span>
        </button>

        <div className="text-xs text-[#9A7866] font-editorial uppercase tracking-wider font-medium text-center">
          Chapter 05 of 07 · Let's Start Over ♡
        </div>

        <button
          type="button"
          onClick={onNextPage}
          className="inline-flex items-center gap-2 min-h-[44px] px-6 py-2.5 rounded-xl bg-[#693D50] hover:bg-[#573142] text-[#FFF8ED] text-xs sm:text-sm font-medium shadow-sm hover:shadow-md transition-all border border-[#C7A66A]/30 cursor-pointer whitespace-nowrap"
          aria-label="Continue to A Little Prayer, A Lot of Love chapter"
        >
          <span>Next: A Little Prayer ♡</span>
          <ChevronRight className="w-4 h-4 text-[#FFF8ED]" />
        </button>
      </div>
    </section>
  );
};
