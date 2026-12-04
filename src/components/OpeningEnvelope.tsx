import React, { useState, useEffect, useRef } from 'react';
import { Feather, RotateCcw, Volume2, VolumeX, Clock } from 'lucide-react';
import { EnvelopeIllustration, EnvelopeAnimationPhase } from './EnvelopeIllustration';
import { PageTurnBook } from './PageTurnBook';
import { authoritativeStoryChapters } from '../config/ektaStoryConfig';
import { romanticAudio } from '../services/soundtrack';
import { paperFlipAudio } from '../services/paperSound';

interface OpeningEnvelopeProps {
  isOpen: boolean;
  onOpen: () => void;
  onLetterRevealed: () => void;
}

export const OpeningEnvelope: React.FC<OpeningEnvelopeProps> = ({
  isOpen,
  onOpen,
  onLetterRevealed,
}) => {
  const [phase, setPhase] = useState<EnvelopeAnimationPhase>(isOpen ? 'revealed' : 'closed');
  const [isAnimating, setIsAnimating] = useState(false);
  const [isAudioMuted, setIsAudioMuted] = useState(() => paperFlipAudio.getIsMuted());
  const [storyReadingSeconds, setStoryReadingSeconds] = useState<number>(0);
  const sequenceTimersRef = useRef<ReturnType<typeof setTimeout>[]>([]);

  // Clear pending animation timers if the user navigates away mid-sequence
  useEffect(() => {
    return () => {
      sequenceTimersRef.current.forEach(clearTimeout);
      sequenceTimersRef.current = [];
    };
  }, []);

  // Track how much time she takes to read the unfolded story
  useEffect(() => {
    if (phase !== 'revealed') return;
    const timer = setInterval(() => {
      setStoryReadingSeconds((prev) => {
        const next = prev + 1;
        try {
          localStorage.setItem('ekta_story_reading_seconds', next.toString());
        } catch {}
        return next;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [phase]);

  const formatReadingTime = (secs: number) => {
    const mins = Math.floor(secs / 60);
    const remainingSecs = secs % 60;
    if (mins === 0) {
      return `${remainingSecs}s`;
    }
    return `${mins}m ${remainingSecs.toString().padStart(2, '0')}s`;
  };

  // Subscribe to audio mute changes
  useEffect(() => {
    return paperFlipAudio.subscribe((muted) => {
      setIsAudioMuted(muted);
    });
  }, []);

  // Coordinated staged cinematic physical opening sequence
  const runOpeningSequence = () => {
    if (isAnimating || phase !== 'closed') return;

    setIsAnimating(true);
    setStoryReadingSeconds(0);
    try {
      localStorage.setItem('ekta_story_reading_seconds', '0');
    } catch {}

    // Clear any leftover timers before starting sequence
    sequenceTimersRef.current.forEach(clearTimeout);
    sequenceTimersRef.current = [];

    // Stage 1: Wax seal press and crack fissure (0.0s - 0.35s)
    setPhase('seal-press');
    paperFlipAudio.playWaxCrack();

    // Stage 2: Wax seal breaking & splitting into fragments (0.35s - 0.75s)
    sequenceTimersRef.current.push(
      setTimeout(() => {
        setPhase('seal-break');
      }, 350)
    );

    // Stage 3: Triangular flap 3D folds backwards from hinge (0.75s - 1.55s)
    sequenceTimersRef.current.push(
      setTimeout(() => {
        setPhase('flap-opening');
        paperFlipAudio.playFlapOpen();
      }, 750)
    );

    // Stage 4: Letter slides smoothly out of pocket (1.55s - 2.45s)
    sequenceTimersRef.current.push(
      setTimeout(() => {
        setPhase('letter-sliding');
        paperFlipAudio.playLetterSlide();
      }, 1550)
    );

    // Stage 5: Letter reaches full emergence & blooms into focus (2.45s - 2.95s)
    sequenceTimersRef.current.push(
      setTimeout(() => {
        setPhase('letter-reveal');
        paperFlipAudio.playLetterUnfold();
      }, 2450)
    );

    // Stage 6: Seamlessly cross-fade into the page-turn book reading experience (at ~3.0s)
    sequenceTimersRef.current.push(
      setTimeout(() => {
        setStoryReadingSeconds(0);
        try {
          localStorage.setItem('ekta_story_reading_seconds', '0');
        } catch {}
        setPhase('revealed');
        setIsAnimating(false);
        onOpen();

        sequenceTimersRef.current.push(
          setTimeout(() => {
            const letterCard = document.getElementById('story-book-section');
            if (letterCard) {
              letterCard.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
          }, 100)
        );
      }, 2980)
    );
  };

  const handleResetToSealed = () => {
    if (isAnimating) return;
    setStoryReadingSeconds(0);
    try {
      localStorage.setItem('ekta_story_reading_seconds', '0');
    } catch {}
    setPhase('closed');
    romanticAudio.pause();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleToggleSound = () => {
    paperFlipAudio.toggleMute();
  };

  const handleCompleteStory = () => {
    if (storyReadingSeconds >= 5) {
      try {
        fetch('/api/reading-time/report', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            section: 'Chapter 1: A Story Written for Ekta (10-Year Confession)',
            seconds: storyReadingSeconds,
            formattedDuration: formatReadingTime(storyReadingSeconds),
          }),
        }).catch(() => {});
      } catch {}
    }
    onLetterRevealed();
  };

  return (
    <section
      id="envelope-section"
      className="min-h-screen flex flex-col items-center justify-center px-4 sm:px-6 pt-6 sm:pt-8 md:pt-10 pb-10 sm:pb-14 relative overflow-hidden bg-[#FFF8ED]"
      aria-label="A Story for Ekta"
    >
      {/* STATE A: Sealed Envelope & 3D Opening Animation Experience */}
      {phase !== 'revealed' ? (
        <div className="flex flex-col items-center justify-center w-full max-w-2xl mx-auto my-auto space-y-6 sm:space-y-8">
          {/* Refined Editorial Header Composition */}
          <header className="text-center w-full max-w-xl mx-auto flex flex-col items-center animate-[fadeSlideDown_0.8s_ease-out]">
            {/* Elegant Kicker Lockup */}
            <div className="inline-flex items-center gap-2.5 mb-2.5">
              <span className="h-px w-8 bg-gradient-to-r from-transparent to-[#C7A66A]/60" aria-hidden="true" />
              <span className="font-editorial text-lg sm:text-xl font-medium tracking-widest uppercase text-[#693D50]">
                For Ekta ♡
              </span>
              <span className="h-px w-8 bg-gradient-to-l from-transparent to-[#C7A66A]/60" aria-hidden="true" />

              <button
                type="button"
                onClick={handleToggleSound}
                className="ml-1 p-1 rounded-full text-[#9A7866] hover:text-[#693D50] hover:bg-[#F4DDE1]/40 transition-colors cursor-pointer"
                title={isAudioMuted ? 'Turn on paper sounds' : 'Mute paper sounds'}
                aria-label={isAudioMuted ? 'Turn on paper sounds' : 'Mute paper sounds'}
              >
                {isAudioMuted ? <VolumeX className="w-3.5 h-3.5 opacity-60" /> : <Volume2 className="w-3.5 h-3.5 text-[#C7A66A]" />}
              </button>
            </div>

            {/* Editorial Serif Headline with balanced line breaks */}
            <h1 className="font-editorial text-3xl sm:text-4xl md:text-5xl text-[#693D50] font-normal leading-[1.18] tracking-tight max-w-lg text-balance">
              Hey Ekta, I have a little story to tell you...
            </h1>

            {/* Subtle Champagne Gold Ornamental Divider */}
            <div className="flex items-center justify-center gap-2 my-3 text-[#C7A66A]/70" aria-hidden="true">
              <span className="h-px w-10 sm:w-14 bg-gradient-to-r from-transparent to-[#C7A66A]/50" />
              <span className="text-[10px] tracking-widest text-[#C7A66A]">✦</span>
              <span className="h-px w-10 sm:w-14 bg-gradient-to-l from-transparent to-[#C7A66A]/50" />
            </div>

            {/* Subtitle in comfortable, warm typography */}
            <p className="text-sm sm:text-base text-[#9A817B] font-letter italic max-w-md leading-relaxed text-balance">
              Some stories stay in the heart for years before they find the courage to be told.
            </p>
          </header>

          {/* Staged 3D Physical Envelope Centerpiece */}
          <div className="w-full relative z-20 flex items-center justify-center">
            <EnvelopeIllustration
              phase={phase}
              onSealClick={runOpeningSequence}
              disabled={isAnimating}
            />
          </div>

          {/* Subtle Instruction: Open your letter ♡ */}
          <div className="relative z-20 text-center flex flex-col items-center justify-center animate-[fadeSlideUp_0.9s_ease-out_0.2s_both]">
            <p className="font-editorial italic text-base sm:text-lg text-[#693D50]/90 tracking-wide flex items-center justify-center gap-1.5">
              <span>
                {phase === 'closed'
                  ? 'Open your letter ♡'
                  : phase === 'seal-press' || phase === 'seal-break'
                  ? 'Unsealing with all my heart...'
                  : phase === 'flap-opening'
                  ? 'Unfolding her story...'
                  : 'Revealing the letter...'}
              </span>
            </p>
          </div>
        </div>
      ) : (
        /* STATE B: Unfolded Letter & Authentic Physical 3D Page-Turn Experience */
        <div id="story-book-section" className="w-full flex-1 flex flex-col items-center animate-[letterUnfoldSmooth_0.8s_cubic-bezier(0.16,1,0.3,1)]">
          {/* Top Banner Ribbon */}
          <div className="w-full max-w-3xl flex flex-wrap items-center justify-between gap-3 mb-4 px-2">
            <div className="flex items-center gap-2.5 flex-wrap">
              <span className="font-editorial text-xl sm:text-2xl text-[#693D50] inline-flex items-center gap-2">
                <Feather className="w-4 h-4 text-[#C7A66A]" />
                A Story Written for Ekta ♡
              </span>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-serif text-[#9A7866] bg-[#F8F0E5] border border-[#C7A66A]/30 shadow-2xs">
                <Clock className="w-3 h-3 text-[#C7A66A]" />
                <span>Reading time: {formatReadingTime(storyReadingSeconds)} ♡</span>
              </span>
            </div>

            <button
              onClick={handleResetToSealed}
              className="inline-flex items-center gap-1.5 text-xs text-[#9A7866] hover:text-[#693D50] transition-colors py-1.5 px-3 rounded-full bg-[#F8F0E5]/80 hover:bg-[#F4DDE1]/60 border border-[#C7A66A]/30 cursor-pointer"
              title="Close back to sealed envelope"
            >
              <RotateCcw className="w-3.5 h-3.5 text-[#C7A66A]" />
              <span className="font-medium">View Envelope</span>
            </button>
          </div>

          {/* Genuine 3D Hardcover Page-Turn Book with exact story chapters */}
          <PageTurnBook
            chapters={authoritativeStoryChapters}
            initialChapterIndex={0}
            sectionTitle="Chapter"
            badgeLabel="10-Year Confession"
            completeButtonText="Continue to My Letter & Notes ♡"
            onComplete={handleCompleteStory}
            onReturnHome={handleResetToSealed}
          />
        </div>
      )}

      <style>{`
        @keyframes fadeSlideDown {
          from {
            opacity: 0;
            transform: translateY(-12px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        @keyframes fadeSlideUp {
          from {
            opacity: 0;
            transform: translateY(12px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        @keyframes letterUnfoldSmooth {
          from {
            opacity: 0;
            transform: translateY(16px) scale(0.98);
          }
          to {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }
        @media (prefers-reduced-motion: reduce) {
          .animate-[fadeSlideDown_0.8s_ease-out],
          .animate-[fadeSlideUp_0.9s_ease-out_0.2s_both],
          .animate-[letterUnfoldSmooth_0.8s_cubic-bezier(0.16,1,0.3,1)] {
            animation: none !important;
            opacity: 1 !important;
            transform: none !important;
          }
        }
      `}</style>
    </section>
  );
};
