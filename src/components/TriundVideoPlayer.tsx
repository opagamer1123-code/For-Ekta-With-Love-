import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  Play,
  Pause,
  Volume2,
  VolumeX,
  Maximize,
  Minimize,
  RotateCcw,
  ArrowDown,
  AlertCircle,
  Heart,
} from 'lucide-react';
import { TriundMediaData } from '../services/triundMedia';
import { romanticAudio } from '../services/soundtrack';

interface TriundVideoPlayerProps {
  media: TriundMediaData;
  hasVideo: boolean;
  isLoading: boolean;
  onScrollToLetter?: () => void;
}

function formatTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return '0:00';
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

export const TriundVideoPlayer: React.FC<TriundVideoPlayerProps> = ({
  media,
  hasVideo,
  isLoading,
  onScrollToLetter,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const hideControlsTimerRef = useRef<number | null>(null);

  const [isPlaying, setIsPlaying] = useState(false);
  const [hasEnded, setHasEnded] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [volume, setVolume] = useState(1);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [bufferedPercent, setBufferedPercent] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showControls, setShowControls] = useState(true);
  const [videoError, setVideoError] = useState(false);

  // Reset player state when videoUrl changes
  useEffect(() => {
    setIsPlaying(false);
    setHasEnded(false);
    setCurrentTime(0);
    setDuration(0);
    setBufferedPercent(0);
    setVideoError(false);
    setShowControls(true);
  }, [media.videoUrl]);

  // Listen to fullscreen state changes
  useEffect(() => {
    const handleFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', handleFsChange);
    return () => document.removeEventListener('fullscreenchange', handleFsChange);
  }, []);

  // Clean up timers & resume ambient audio if paused by this player
  useEffect(() => {
    return () => {
      if (hideControlsTimerRef.current) {
        window.clearTimeout(hideControlsTimerRef.current);
      }
      try {
        if (romanticAudio.getIsPausedByReel()) {
          romanticAudio.resumeFromReel();
        }
      } catch {
        // ignore soundtrack errors
      }
    };
  }, []);

  const scheduleHideControls = useCallback(() => {
    if (hideControlsTimerRef.current) {
      window.clearTimeout(hideControlsTimerRef.current);
    }
    hideControlsTimerRef.current = window.setTimeout(() => {
      if (videoRef.current && !videoRef.current.paused) {
        setShowControls(false);
      }
    }, 2800);
  }, []);

  const revealControls = useCallback(() => {
    setShowControls(true);
    scheduleHideControls();
  }, [scheduleHideControls]);

  const togglePlay = useCallback(async () => {
    const video = videoRef.current;
    if (!video) return;

    if (video.paused || video.ended) {
      try {
        romanticAudio.pauseForReel();
      } catch {
        // ignore soundtrack errors
      }
      setHasEnded(false);
      try {
        await video.play();
        setIsPlaying(true);
        scheduleHideControls();
      } catch {
        setVideoError(true);
      }
    } else {
      video.pause();
      setIsPlaying(false);
      setShowControls(true);
    }
  }, [scheduleHideControls]);

  const toggleMute = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;
    const nextMuted = !video.muted;
    video.muted = nextMuted;
    setIsMuted(nextMuted);
    if (!nextMuted && video.volume === 0) {
      video.volume = 0.8;
      setVolume(0.8);
    }
  }, []);

  const handleVolumeChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const video = videoRef.current;
    const val = parseFloat(e.target.value);
    setVolume(val);
    if (video) {
      video.volume = val;
      video.muted = val === 0;
      setIsMuted(val === 0);
    }
  }, []);

  const handleSeek = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const video = videoRef.current;
      const nextTime = parseFloat(e.target.value);
      setCurrentTime(nextTime);
      if (video) {
        video.currentTime = nextTime;
        if (hasEnded) setHasEnded(false);
      }
    },
    [hasEnded]
  );

  const toggleFullscreen = useCallback(async () => {
    const container = containerRef.current;
    const video = videoRef.current as
      | (HTMLVideoElement & {
          webkitEnterFullscreen?: () => void;
        })
      | null;

    if (!container) return;

    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
      } else if (container.requestFullscreen) {
        await container.requestFullscreen();
      } else if (video?.webkitEnterFullscreen) {
        video.webkitEnterFullscreen();
      }
    } catch {
      if (video?.webkitEnterFullscreen) {
        try {
          video.webkitEnterFullscreen();
        } catch {
          // ignore
        }
      }
    }
  }, []);

  const handleTimeUpdate = () => {
    const video = videoRef.current;
    if (!video) return;
    setCurrentTime(video.currentTime);
    if (video.buffered.length > 0 && video.duration > 0) {
      const end = video.buffered.end(video.buffered.length - 1);
      setBufferedPercent(Math.min(100, (end / video.duration) * 100));
    }
  };

  const progressPercent = duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;

  return (
    <div className="w-full">
      {/* Vintage Stationery Framed Video Viewport */}
      <div
        ref={containerRef}
        onMouseMove={hasVideo ? revealControls : undefined}
        onTouchStart={hasVideo ? revealControls : undefined}
        className={`relative w-full rounded-2xl overflow-hidden border border-[#C7A66A]/40 shadow-[0_10px_30px_rgba(105,61,80,0.08)] group select-none ${
          hasVideo && media.videoUrl
            ? 'aspect-video bg-[#2B1D24]'
            : 'min-h-[300px] sm:min-h-[340px] sm:aspect-video bg-[#FFFDF9]'
        }`}
      >
        {isLoading ? (
          /* Warm Ivory Loading State */
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-gradient-to-b from-[#FFFDF9] via-[#FFF8ED] to-[#F8F0E5] text-[#693D50]">
            <div className="w-7 h-7 rounded-full border-2 border-[#C7A66A]/35 border-t-[#A64D68] animate-spin mb-3" />
            <span className="font-letter italic text-sm text-[#9A7866]">
              Preparing your Triund memory...
            </span>
          </div>
        ) : !hasVideo || !media.videoUrl ? (
          /* ================================================================== */
          /* VINTAGE SCRAPBOOK "VIDEO COMING SOON" POSTCARD PLACEHOLDER         */
          /* Matches "My Letter for Ekta ♡" warm ivory, blush, burgundy & gold  */
          /* ================================================================== */
          <div
            className="relative sm:absolute sm:inset-0 min-h-[300px] sm:min-h-0 py-8 sm:py-6 flex flex-col items-center justify-center px-5 sm:px-10 text-center overflow-hidden"
            style={{
              background:
                'radial-gradient(ellipse at 50% 35%, rgba(255, 242, 214, 0.72) 0%, rgba(248, 220, 229, 0.32) 48%, rgba(255, 253, 249, 0.96) 100%)',
            }}
          >
            {/* Delicate Hand-Drawn Scrapbook Mountain & Gold Starlight Illustration */}
            <svg
              viewBox="0 0 800 450"
              className="absolute inset-0 w-full h-full pointer-events-none"
              preserveAspectRatio="xMidYMid slice"
              aria-hidden="true"
            >
              <defs>
                <radialGradient id="scrapbookSunAura" cx="50%" cy="68%" r="48%">
                  <stop offset="0%" stopColor="#FFF2D6" stopOpacity="0.95" />
                  <stop offset="55%" stopColor="#F8DCE5" stopOpacity="0.45" />
                  <stop offset="100%" stopColor="#FFFDF9" stopOpacity="0" />
                </radialGradient>
                <linearGradient id="scrapbookPeakBack" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#F4DDE1" stopOpacity="0.55" />
                  <stop offset="100%" stopColor="#F8F0E5" stopOpacity="0.85" />
                </linearGradient>
                <linearGradient id="scrapbookPeakFront" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#F8F0E5" stopOpacity="0.9" />
                  <stop offset="100%" stopColor="#FFF8ED" stopOpacity="1" />
                </linearGradient>
              </defs>

              {/* Soft Warm Golden Sunlight Aura */}
              <ellipse cx="400" cy="310" rx="320" ry="150" fill="url(#scrapbookSunAura)" />

              {/* Delicate Golden Four-Point Sparkles (matching ScrapbookIllustrations) */}
              <g fill="#C7A66A" opacity="0.65">
                <path d="M130 78 Q130 83 135 83 Q130 83 130 88 Q130 83 125 83 Q130 83 130 78" className="triund-star-twinkle" />
                <path d="M668 82 Q668 87 673 87 Q668 87 668 92 Q668 87 663 87 Q668 87 668 82" className="triund-star-twinkle-slow" />
                <path d="M238 56 Q238 60 242 60 Q238 60 238 64 Q238 60 234 60 Q238 60 238 56" opacity="0.7" />
                <path d="M565 62 Q565 66 569 66 Q565 66 565 70 Q565 66 561 66 Q565 66 565 62" opacity="0.7" />
              </g>
              <circle cx="195" cy="116" r="1.6" fill="#D99AA5" opacity="0.65" />
              <circle cx="608" cy="112" r="1.6" fill="#D99AA5" opacity="0.65" />
              <circle cx="315" cy="70" r="1.3" fill="#C7A66A" opacity="0.55" />
              <circle cx="490" cy="72" r="1.3" fill="#C7A66A" opacity="0.55" />

              {/* Soft Watercolor Himalayan Ridges */}
              <path
                d="M0 370 L95 304 L185 332 L292 256 L372 296 L448 244 L540 302 L630 264 L728 322 L800 294 L800 450 L0 450 Z"
                fill="url(#scrapbookPeakBack)"
              />
              <path
                d="M0 370 L95 304 L185 332 L292 256 L372 296 L448 244 L540 302 L630 264 L728 322 L800 294"
                fill="none"
                stroke="#C7A66A"
                strokeOpacity="0.42"
                strokeWidth="1.2"
              />
              <path
                d="M0 406 L145 360 L270 384 L410 342 L560 380 L692 352 L800 386 L800 450 L0 450 Z"
                fill="url(#scrapbookPeakFront)"
              />
              <path
                d="M0 406 L145 360 L270 384 L410 342 L560 380 L692 352 L800 386"
                fill="none"
                stroke="#D99AA5"
                strokeOpacity="0.35"
                strokeWidth="1"
                strokeDasharray="3 4"
              />
            </svg>

            {/* Delicate Inner Gold Stationery Frame */}
            <div
              className="absolute inset-2.5 sm:inset-4 rounded-xl border border-[#C7A66A]/30 pointer-events-none"
              aria-hidden="true"
            />

            {/* Vintage Scrapbook Foreground Content */}
            <div className="relative z-10 max-w-md mx-auto flex flex-col items-center">
              {/* Warm Blush & Gold Medallion */}
              <div className="w-11 h-11 sm:w-13 sm:h-13 rounded-full bg-[#FFFDF9] border border-[#C7A66A]/55 shadow-[0_6px_18px_rgba(166,77,104,0.12)] flex items-center justify-center mb-3">
                <svg
                  viewBox="0 0 28 28"
                  fill="none"
                  className="w-5 h-5 sm:w-6 sm:h-6 text-[#A64D68]"
                  aria-hidden="true"
                >
                  <path
                    d="M4 20 L11 10 L15 15 L18.5 11.5 L24 20 H4 Z"
                    stroke="currentColor"
                    strokeWidth="1.4"
                    strokeLinejoin="round"
                  />
                  <path
                    d="M14 4.5 C15 6.4 15.8 7.4 15.8 8.4 C15.8 9.4 15 10.2 14 10.2 C13 10.2 12.2 9.4 12.2 8.4 C12.2 7.4 13 6.4 14 4.5 Z"
                    fill="#C7A66A"
                  />
                </svg>
              </div>

              <span className="font-editorial text-[11px] sm:text-xs uppercase tracking-[0.2em] text-[#9A7866] mb-1">
                Triund · Hanuman Temple
              </span>

              <h3 className="font-editorial text-2xl sm:text-3xl md:text-4xl text-[#693D50] font-normal tracking-tight leading-tight text-balance">
                Video Coming Soon
              </h3>

              <p className="mt-2 sm:mt-3 font-letter italic text-xs sm:text-sm md:text-[15px] text-[#5A3545]/85 leading-relaxed text-balance">
                My real journey to Triund and the moment I respectfully offer this prayer letter at the feet of Lord Hanuman will be placed right here once I return from the mountains.
              </p>

              <div className="mt-3.5 sm:mt-4 flex items-center gap-2 font-handwriting text-base sm:text-lg text-[#A64D68]">
                <span className="h-px w-6 bg-[#C7A66A]/50" aria-hidden="true" />
                <Heart className="w-3 h-3 fill-[#F4DDE1] text-[#A64D68]" aria-hidden="true" />
                <span>Recorded personally for Ekta</span>
                <span className="h-px w-6 bg-[#C7A66A]/50" aria-hidden="true" />
              </div>
            </div>
          </div>
        ) : (
          /* ================================================================== */
          /* REAL UPLOADED TRIUND VIDEO PLAYER (SCRAPBOOK FRAMED)               */
          /* ================================================================== */
          <>
            <video
              ref={videoRef}
              src={media.videoUrl}
              poster={media.thumbnailUrl || undefined}
              playsInline
              preload="metadata"
              onClick={togglePlay}
              onLoadedMetadata={(e) => {
                setDuration(e.currentTarget.duration || 0);
              }}
              onTimeUpdate={handleTimeUpdate}
              onPlay={() => {
                try {
                  romanticAudio.pauseForReel();
                } catch {
                  // ignore soundtrack errors
                }
                setIsPlaying(true);
                setHasEnded(false);
              }}
              onPause={() => {
                setIsPlaying(false);
                setShowControls(true);
              }}
              onEnded={() => {
                setIsPlaying(false);
                setHasEnded(true);
                setShowControls(true);
                try {
                  if (romanticAudio.getIsPausedByReel()) {
                    romanticAudio.resumeFromReel();
                  }
                } catch {
                  // ignore
                }
              }}
              onError={() => setVideoError(true)}
              className="w-full h-full object-contain bg-[#2B1D24] cursor-pointer"
            />

            {/* Video Error State */}
            {videoError && (
              <div className="absolute inset-0 bg-[#FFFDF9]/95 flex flex-col items-center justify-center p-6 text-center text-[#693D50]">
                <AlertCircle className="w-8 h-8 text-[#A64D68] mb-3" />
                <p className="font-editorial text-lg">
                  Unable to play this video format on this browser.
                </p>
                <a
                  href={media.videoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-3 text-xs underline text-[#A64D68]"
                >
                  Open video file directly
                </a>
              </div>
            )}

            {/* Central Play Button Overlay */}
            {!isPlaying && !hasEnded && !videoError && (
              <button
                type="button"
                onClick={togglePlay}
                className="absolute inset-0 flex flex-col items-center justify-center bg-gradient-to-t from-[#2B1D24]/65 via-[#2B1D24]/20 to-[#2B1D24]/15 transition-opacity cursor-pointer group/play"
                aria-label="Play Triund video"
              >
                <span className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-[#FFFDF9]/95 border-2 border-[#C7A66A] text-[#693D50] flex items-center justify-center shadow-[0_12px_32px_rgba(43,29,36,0.3)] group-hover/play:scale-105 transition-transform duration-200">
                  <Play className="w-7 h-7 sm:w-8 sm:h-8 fill-[#A64D68] text-[#A64D68] ml-1" />
                </span>
                <span className="mt-3 text-xs sm:text-sm font-letter italic text-[#FFF8ED] drop-shadow">
                  Watch the journey to Triund ♡
                </span>
              </button>
            )}

            {/* Warm Parchment Post-Playback Overlay Guiding to the Letter */}
            {hasEnded && !videoError && (
              <div className="absolute inset-0 bg-[#FFFDF9]/92 backdrop-blur-[2px] flex flex-col items-center justify-center px-6 text-center animate-in fade-in duration-300">
                <p className="font-editorial text-xl sm:text-2xl text-[#693D50] mb-1.5">
                  Now, read the prayer I carried with me ♡
                </p>
                <p className="font-letter italic text-xs sm:text-sm text-[#9A7866] mb-5">
                  Every word written for Hanuman Dada, and for you.
                </p>
                <div className="flex flex-wrap items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={togglePlay}
                    className="inline-flex items-center gap-2 min-h-[44px] px-4 py-2 rounded-xl border border-[#C7A66A]/45 bg-[#FFF8ED] hover:bg-[#F8F0E5] text-[#693D50] text-xs sm:text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <RotateCcw className="w-4 h-4 text-[#C7A66A]" />
                    <span>Watch Again</span>
                  </button>

                  {onScrollToLetter && (
                    <button
                      type="button"
                      onClick={onScrollToLetter}
                      className="inline-flex items-center gap-2 min-h-[44px] px-5 py-2 rounded-xl bg-[#693D50] hover:bg-[#573142] text-[#FFF8ED] border border-[#C7A66A]/35 text-xs sm:text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <span>Read My Prayer Letter</span>
                      <ArrowDown className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            )}

            {/* Playback Control Bar */}
            {!videoError && (
              <div
                className={`absolute inset-x-0 bottom-0 px-3 sm:px-5 pt-8 pb-3 sm:pb-4 bg-gradient-to-t from-[#2B1D24]/88 via-[#2B1D24]/50 to-transparent transition-opacity duration-300 ${
                  showControls || !isPlaying ? 'opacity-100' : 'opacity-0 pointer-events-none'
                }`}
              >
                {/* Scrubbable Progress Bar */}
                <div className="relative w-full h-5 flex items-center mb-1.5">
                  <div className="w-full h-1.5 rounded-full bg-white/25 overflow-hidden relative">
                    <div
                      className="absolute inset-y-0 left-0 bg-white/35 rounded-full"
                      style={{ width: `${bufferedPercent}%` }}
                    />
                    <div
                      className="absolute inset-y-0 left-0 bg-[#E6CA85] rounded-full"
                      style={{ width: `${progressPercent}%` }}
                    />
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={duration || 0}
                    step={0.1}
                    value={currentTime}
                    onChange={handleSeek}
                    aria-label="Seek video timeline"
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                  />
                </div>

                {/* Controls Row */}
                <div className="flex items-center justify-between gap-2 text-[#FFF8ED]">
                  <div className="flex items-center gap-2 sm:gap-3">
                    <button
                      type="button"
                      onClick={togglePlay}
                      className="w-10 h-10 rounded-lg flex items-center justify-center hover:bg-white/15 transition-colors cursor-pointer"
                      aria-label={isPlaying ? 'Pause video' : 'Play video'}
                    >
                      {isPlaying ? (
                        <Pause className="w-4 h-4 sm:w-5 sm:h-5 fill-current" />
                      ) : (
                        <Play className="w-4 h-4 sm:w-5 sm:h-5 fill-current ml-0.5" />
                      )}
                    </button>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={toggleMute}
                        className="w-9 h-9 rounded-lg flex items-center justify-center hover:bg-white/15 transition-colors cursor-pointer"
                        aria-label={isMuted ? 'Unmute video' : 'Mute video'}
                      >
                        {isMuted || volume === 0 ? (
                          <VolumeX className="w-4 h-4" />
                        ) : (
                          <Volume2 className="w-4 h-4" />
                        )}
                      </button>
                      <input
                        type="range"
                        min={0}
                        max={1}
                        step={0.05}
                        value={isMuted ? 0 : volume}
                        onChange={handleVolumeChange}
                        aria-label="Volume"
                        className="hidden sm:block w-20 accent-[#E6CA85] cursor-pointer"
                      />
                    </div>

                    <span className="text-xs font-sans text-[#FFF8ED]/90 tabular-nums">
                      {formatTime(currentTime)} / {formatTime(duration)}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={toggleFullscreen}
                    className="w-10 h-10 rounded-lg flex items-center justify-center hover:bg-white/15 transition-colors cursor-pointer"
                    aria-label={isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
                  >
                    {isFullscreen ? (
                      <Minimize className="w-4 h-4 sm:w-5 sm:h-5" />
                    ) : (
                      <Maximize className="w-4 h-4 sm:w-5 sm:h-5" />
                    )}
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {/* Personal Caption Below Video (Vintage Stationery Quote Strip) */}
      {media.caption && media.caption.trim() && (
        <div className="mt-5 px-4 sm:px-6 py-3.5 rounded-2xl bg-[#FFF8ED]/80 border border-[#C7A66A]/25 text-center">
          <p className="font-letter italic text-sm sm:text-base text-[#5A3545] leading-relaxed whitespace-pre-wrap">
            “{media.caption}”
          </p>
        </div>
      )}
    </div>
  );
};
