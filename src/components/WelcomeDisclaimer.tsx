/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Volume2, Smartphone, ArrowRight } from 'lucide-react';

interface WelcomeDisclaimerProps {
  onContinue: () => void;
}

export const WelcomeDisclaimer: React.FC<WelcomeDisclaimerProps> = ({ onContinue }) => {
  const [isFadingOut, setIsFadingOut] = useState(false);

  const handleContinueClick = () => {
    setIsFadingOut(true);
    setTimeout(() => {
      onContinue();
    }, 700); // Match fade-out transition duration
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

        {/* SECTION 01 — DISPLAY SETTINGS & INSTRUCTIONS */}
        <div className="w-full bg-white/[0.02] border border-white/10 rounded-2xl p-6 md:p-8 mb-8 text-left backdrop-blur-sm">
          <div className="flex items-center justify-between mb-3">
            <span className="font-sans text-[11px] tracking-[0.25em] text-[#C5A878] uppercase font-semibold">
              01 — Display Settings
            </span>
            <Smartphone className="w-4 h-4 text-[#C5A878]" />
          </div>

          <p className="font-sans text-xs md:text-sm text-gray-300 font-light leading-relaxed mb-6">
            For the best experience on your phone, please disable Desktop Site in your browser using the instructions below:
          </p>

          {/* Android Chrome Instructions */}
          <div className="bg-black/40 border border-white/10 rounded-xl p-4 font-sans text-xs md:text-sm text-gray-300 font-light">
            <p className="text-[#C5A878] font-semibold mb-2 uppercase tracking-wider text-[11px]">
              Android Chrome Instructions:
            </p>
            <ol className="space-y-2 pl-4 list-decimal text-gray-300">
              <li>
                Tap the three-dot menu (<strong className="text-white">⋮</strong>) in the top-right corner of your browser.
              </li>
              <li>
                Find the checkbox for <strong className="text-white">Desktop site</strong>.
              </li>
              <li>
                Uncheck or disable it.
              </li>
              <li>
                Return to the website and refresh.
              </li>
            </ol>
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
    </div>
  );
};
