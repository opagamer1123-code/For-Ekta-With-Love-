import React, { useState, useEffect } from 'react';
import { Check, Sparkles, X } from 'lucide-react';

export const DesktopModePhoneBanner: React.FC = () => {
  const [showAutoUntickedToast, setShowAutoUntickedToast] = useState(false);
  const [isDismissed, setIsDismissed] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const enforceAndDetectAutoUntick = () => {
      const hasTouch = navigator.maxTouchPoints > 0 || 'ontouchstart' in window;
      const screenW = window.screen ? Math.min(window.screen.width, window.screen.height) : window.innerWidth;
      const screenH = window.screen ? Math.max(window.screen.width, window.screen.height) : window.innerHeight;
      const isMobileUA = /Android|iPhone|iPod|BlackBerry|IEMobile|Opera Mini|Mobile/i.test(navigator.userAgent);
      const isPhone = hasTouch && (screenW <= 650 || isMobileUA);

      // Desktop site is active on phone if innerWidth is expanded to desktop width on a phone
      const isDesktopEmulation = isPhone && (window.innerWidth >= 750 || window.innerWidth > screenW * 1.35);

      if (isDesktopEmulation) {
        // Automatically untick & neutralize desktop mode immediately
        const isLandscape = window.innerWidth > window.innerHeight;
        const targetWidth = isLandscape ? Math.max(screenW, screenH) : Math.min(screenW, screenH);

        const meta = document.querySelector<HTMLMetaElement>('meta[name="viewport"]');
        if (meta) {
          meta.setAttribute(
            'content',
            `width=${targetWidth || 390}, initial-scale=1.0, minimum-scale=1.0, maximum-scale=1.0, user-scalable=no, viewport-fit=cover`
          );
        }

        document.documentElement.classList.add('desktop-mode-override');
        document.documentElement.classList.add('is-phone-device');
        document.documentElement.classList.add('is-mobile-device');
        document.documentElement.setAttribute('data-desktop-mode-unticked', 'true');

        // Show brief auto-dismiss toast confirming desktop mode was automatically unticked
        setShowAutoUntickedToast(true);
      }
    };

    enforceAndDetectAutoUntick();
    window.addEventListener('resize', enforceAndDetectAutoUntick);
    window.addEventListener('orientationchange', enforceAndDetectAutoUntick);

    return () => {
      window.removeEventListener('resize', enforceAndDetectAutoUntick);
      window.removeEventListener('orientationchange', enforceAndDetectAutoUntick);
    };
  }, []);

  // Auto-dismiss the confirmation toast 4 seconds after it appears
  useEffect(() => {
    if (!showAutoUntickedToast) return;
    const timer = setTimeout(() => {
      setShowAutoUntickedToast(false);
    }, 4000);
    return () => clearTimeout(timer);
  }, [showAutoUntickedToast]);

  if (!showAutoUntickedToast || isDismissed) {
    return null;
  }

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-16 sm:bottom-4 inset-x-3 z-50 max-w-md mx-auto pointer-events-none animate-in fade-in slide-in-from-bottom-3 duration-300"
    >
      <div className="bg-[#FFFDF9]/95 backdrop-blur-md border border-[#A64D68]/30 shadow-[0_8px_30px_rgba(166,77,104,0.22)] rounded-2xl p-3 flex items-center justify-between gap-3 pointer-events-auto">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-7 h-7 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0 shadow-2xs">
            <Check className="w-4 h-4 stroke-[2.5]" />
          </div>
          <div className="min-w-0 text-left">
            <div className="flex items-center gap-1.5">
              <span className="font-semibold text-xs text-[#5A3545]">
                Desktop Mode Unticked
              </span>
              <Sparkles className="w-3 h-3 text-[#C7A66A] animate-spin" style={{ animationDuration: '6s' }} />
            </div>
            <p className="text-[11px] text-[#7A5B64] font-letter leading-tight truncate">
              Mobile layout automatically restored for your phone ♡
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setIsDismissed(true)}
          className="w-6 h-6 rounded-full bg-[#F8DCE5]/60 hover:bg-[#F8DCE5] text-[#A64D68] flex items-center justify-center transition-colors shrink-0 cursor-pointer focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-[#A64D68]"
          title="Dismiss notice"
          aria-label="Dismiss notice"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};
