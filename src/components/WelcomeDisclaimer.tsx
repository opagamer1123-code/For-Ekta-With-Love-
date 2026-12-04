/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Volume2, Smartphone, X, Sparkles, ArrowRight } from 'lucide-react';

interface WelcomeDisclaimerProps {
  onContinue: () => void;
}

export const WelcomeDisclaimer: React.FC<WelcomeDisclaimerProps> = ({ onContinue }) => {
  const [isFadingOut, setIsFadingOut] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [browserType, setBrowserType] = useState<'ios-safari' | 'android-chrome' | 'other'>('other');
  const [mobileLayoutActivated, setMobileLayoutActivated] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const ua = navigator.userAgent || '';
    const isIOS = /iPhone|iPad|iPod/i.test(ua);
    const isAndroid = /Android/i.test(ua);
    const isSafari = /Safari/i.test(ua) && !/Chrome|CriOS|FxiOS/i.test(ua);
    const isChrome = /Chrome|CriOS/i.test(ua);

    if (isIOS || isSafari) {
      setBrowserType('ios-safari');
    } else if (isAndroid || isChrome) {
      setBrowserType('android-chrome');
    } else {
      setBrowserType('other');
    }
  }, []);

  const handleContinueClick = () => {
    setIsFadingOut(true);
    setTimeout(() => {
      onContinue();
    }, 700); // Match fade-out transition duration
  };

  const handleActivateMobileLayout = () => {
    const meta = document.querySelector<HTMLMetaElement>('meta[name="viewport"]');
    if (meta) {
      meta.setAttribute(
        'content',
        'width=device-width, initial-scale=1.0, minimum-scale=1.0, maximum-scale=1.0, user-scalable=no, viewport-fit=cover'
      );
    }
    document.documentElement.classList.add('desktop-mode-override');
    document.documentElement.classList.add('is-mobile-device');
    document.documentElement.setAttribute('data-desktop-mode-unticked', 'true');
    setMobileLayoutActivated(true);
  };

  return (
    <div
      className={`fixed inset-0 z-50 bg-[#050505] text-[#F8F5F0] flex flex-col items-center justify-start overflow-y-auto px-6 py-12 md:py-20 transition-opacity duration-700 selection:bg-[#C5A878]/30 selection:text-white ${
        isFadingOut ? 'opacity-0 pointer-events-none' : 'opacity-100 animate-in fade-in duration-1000'
      }`}
    >
      {/* Background cinematic ambient lighting */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-[#181512] via-[#050505] to-[#050505] pointer-events-none" />

      <div className="relative z-10 max-w-xl w-full mx-auto flex flex-col items-center text-center my-auto py-6">
        
        {/* Small uppercase label */}
        <p className="text-[11px] md:text-xs uppercase tracking-[0.35em] text-[#C5A878] font-sans font-medium mb-4 animate-in fade-in duration-700">
          A Personal Experience
        </p>

        {/* Main Heading */}
        <h1 className="font-serif text-3xl md:text-5xl font-light tracking-[0.18em] mb-4 text-[#FFFDF9] uppercase leading-tight">
          Before We Begin
        </h1>

        {/* Supporting message */}
        <p className="font-sans text-sm md:text-base text-gray-300 font-light mb-12 tracking-wide leading-relaxed">
          A little preparation will make this experience even more special.
        </p>

        {/* SECTION 01 — DISPLAY SETTINGS */}
        <div className="w-full bg-white/[0.02] border border-white/10 rounded-2xl p-6 md:p-8 mb-8 text-left backdrop-blur-sm">
          <div className="flex items-center justify-between mb-3">
            <span className="font-sans text-[11px] tracking-[0.25em] text-[#C5A878] uppercase font-semibold">
              01 — Display Settings
            </span>
            <Smartphone className="w-4 h-4 text-[#C5A878]" />
          </div>

          <p className="font-sans text-xs md:text-sm text-gray-300 font-light leading-relaxed mb-6">
            For the best experience on your phone, please disable Desktop Site in your browser.
          </p>

          <div className="flex flex-col sm:flex-row gap-3">
            <button
              type="button"
              onClick={() => setIsModalOpen(true)}
              className="flex-1 py-3.5 px-5 rounded-xl bg-[#C5A878] hover:bg-[#b59868] text-black font-sans text-xs font-semibold tracking-wider uppercase transition-all shadow-[0_4px_20px_rgba(197,168,120,0.25)] cursor-pointer text-center"
            >
              Switch to Mobile View
            </button>

            <button
              type="button"
              onClick={handleActivateMobileLayout}
              className={`flex-1 py-3.5 px-5 rounded-xl border text-xs font-sans font-medium tracking-wider uppercase transition-all cursor-pointer text-center ${
                mobileLayoutActivated
                  ? 'bg-emerald-950/40 border-emerald-500/50 text-emerald-300 shadow-[0_0_15px_rgba(16,185,129,0.2)]'
                  : 'bg-transparent border-white/20 hover:border-[#C5A878]/60 text-white'
              }`}
            >
              {mobileLayoutActivated ? '✓ Mobile Layout Active' : 'Continue in Mobile Layout'}
            </button>
          </div>
        </div>

        {/* SECTION 02 — AUDIO SETTINGS */}
        <div className="w-full bg-white/[0.02] border border-white/10 rounded-2xl p-6 md:p-8 mb-12 text-left backdrop-blur-sm">
          <div className="flex items-center justify-between mb-3">
            <span className="font-sans text-[11px] tracking-[0.25em] text-[#C5A878] uppercase font-semibold">
              02 — Audio Settings
            </span>
            <Volume2 className="w-4 h-4 text-[#C5A878]" />
          </div>

          <p className="font-sans text-xs md:text-sm text-gray-300 font-light leading-relaxed mb-6">
            For the intended audio experience, we recommend adjusting your device volume.
          </p>

          <div className="flex items-center justify-between bg-black/40 border border-white/10 rounded-xl px-5 py-4">
            <span className="font-sans text-xs tracking-widest text-gray-400 uppercase">
              Recommended Volume
            </span>
            <span className="font-serif text-xl md:text-2xl font-bold text-[#C5A878] tracking-wider">
              40–45%
            </span>
          </div>
        </div>

        {/* MAIN ENTER BUTTON */}
        <div className="w-full flex flex-col items-center">
          <button
            onClick={handleContinueClick}
            className="group relative inline-flex items-center justify-center gap-3 w-full sm:w-auto px-10 py-5 text-sm md:text-base font-sans tracking-[0.2em] uppercase text-black bg-[#C5A878] hover:bg-[#b59868] rounded-2xl overflow-hidden transition-all duration-500 shadow-[0_8px_30px_rgba(197,168,120,0.3)] hover:shadow-[0_8px_40px_rgba(197,168,120,0.45)] hover:scale-[1.01] active:scale-[0.98] cursor-pointer font-semibold"
          >
            <span>Begin the Experience</span>
            <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1" />
          </button>
        </div>

      </div>

      {/* INSTRUCTIONAL MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 animate-in fade-in duration-300">
          <div className="relative bg-[#111111] border border-[#C5A878]/30 rounded-3xl max-w-md w-full p-6 md:p-8 text-left shadow-[0_20px_60px_rgba(0,0,0,0.8)]">
            <button
              onClick={() => setIsModalOpen(false)}
              className="absolute top-5 right-5 w-8 h-8 rounded-full bg-white/5 hover:bg-white/10 text-gray-400 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
              aria-label="Close modal"
            >
              <X className="w-4 h-4" />
            </button>

            <h3 className="font-serif text-xl md:text-2xl font-light text-[#FFFDF9] mb-2 uppercase tracking-wide">
              Disable Desktop Site
            </h3>
            <p className="font-sans text-xs text-[#C5A878] mb-6 uppercase tracking-wider">
              {browserType === 'ios-safari' ? 'iPhone Safari Instructions' : browserType === 'android-chrome' ? 'Android Chrome Instructions' : 'General Browser Instructions'}
            </p>

            {browserType === 'ios-safari' && (
              <ol className="space-y-3 font-sans text-xs md:text-sm text-gray-300 font-light mb-6">
                <li className="flex items-start gap-3">
                  <span className="text-[#C5A878] font-mono">1.</span>
                  <span>Tap the page settings button or <strong className="text-white">AA</strong> menu icon on the left of the address bar.</span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="text-[#C5A878] font-mono">2.</span>
                  <span>Select <strong className="text-white">Website Settings</strong> or <strong className="text-white">Request Mobile Website</strong>.</span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="text-[#C5A878] font-mono">3.</span>
                  <span>Turn off Request Desktop Website if it is enabled.</span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="text-[#C5A878] font-mono">4.</span>
                  <span>Refresh the page.</span>
                </li>
              </ol>
            )}

            {browserType === 'android-chrome' && (
              <ol className="space-y-3 font-sans text-xs md:text-sm text-gray-300 font-light mb-6">
                <li className="flex items-start gap-3">
                  <span className="text-[#C5A878] font-mono">1.</span>
                  <span>Tap the three-dot menu (<strong className="text-white">⋮</strong>) in the top-right corner of your browser.</span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="text-[#C5A878] font-mono">2.</span>
                  <span>Find the checkbox for <strong className="text-white">Desktop site</strong>.</span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="text-[#C5A878] font-mono">3.</span>
                  <span>Uncheck or disable it.</span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="text-[#C5A878] font-mono">4.</span>
                  <span>Return to the website and refresh.</span>
                </li>
              </ol>
            )}

            {browserType === 'other' && (
              <ol className="space-y-3 font-sans text-xs md:text-sm text-gray-300 font-light mb-6">
                <li className="flex items-start gap-3">
                  <span className="text-[#C5A878] font-mono">1.</span>
                  <span>Open your browser menu or settings.</span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="text-[#C5A878] font-mono">2.</span>
                  <span>Look for <strong className="text-white">Desktop site</strong> or <strong className="text-white">Request Desktop Website</strong>.</span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="text-[#C5A878] font-mono">3.</span>
                  <span>Turn it off if enabled, or click &apos;Continue in Mobile Layout&apos; below.</span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="text-[#C5A878] font-mono">4.</span>
                  <span>Refresh the page.</span>
                </li>
              </ol>
            )}

            <p className="text-[11px] text-gray-400 italic mb-6">
              Note: Browser settings are managed directly by your browser app.
            </p>

            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => {
                  handleActivateMobileLayout();
                  setIsModalOpen(false);
                }}
                className="flex-1 py-3 px-4 rounded-xl bg-white/10 hover:bg-white/15 text-white font-sans text-xs font-medium uppercase tracking-wider transition-colors cursor-pointer text-center"
              >
                Use Mobile Layout Instead
              </button>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="flex-1 py-3 px-4 rounded-xl bg-[#C5A878] hover:bg-[#b59868] text-black font-sans text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer text-center"
              >
                Got It
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
