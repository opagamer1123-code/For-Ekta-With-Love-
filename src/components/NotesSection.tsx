import React from 'react';
import { ReelsGallery } from './ReelsGallery';
import { VintageReelModal } from './VintageReelModal';
import { DiaryNote } from '../types/notes';

// Backward compatibility export of VideoViewerOverlay
export const VideoViewerOverlay = VintageReelModal;

interface NotesSectionProps {
  notes?: DiaryNote[];
  isOwnerMode?: boolean;
  onUpdateNotes?: (notes: DiaryNote[]) => void;
  activeTab?: 'shared' | 'private';
  onTabChange?: (tab: 'shared' | 'private') => void;
  onSwitchToOwnerMode?: () => void;
  onNextPage?: () => void;
  onPrevPage?: () => void;
}

export const NotesSection: React.FC<NotesSectionProps> = ({
  onNextPage,
  onPrevPage,
}) => {
  return (
    <section
      id="notes-section"
      className="min-h-[calc(100vh-140px)] flex flex-col justify-center items-center py-6 sm:py-10 px-3 sm:px-6 lg:px-8 max-w-5xl mx-auto w-full relative z-20 animate-in fade-in duration-300"
      aria-label="Chapter 3: Moments in Motion ♡ - Video Memories"
    >
      {/* Pure Reels Only Discovery Feed */}
      <ReelsGallery />

      {/* Bottom Dedicated Page Navigation */}
      <div className="mt-14 pt-8 border-t border-[#C7A66A]/25 flex flex-col sm:flex-row items-center justify-between gap-4 w-full">
        {onPrevPage ? (
          <button
            onClick={onPrevPage}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-[#C7A66A]/40 hover:border-[#C7A66A] text-[#693D50] hover:bg-[#F8F0E5] text-sm font-medium transition-all cursor-pointer"
            aria-label="Return to My Letter page"
          >
            <span>← Previous: My Letter</span>
          </button>
        ) : (
          <div className="invisible sm:block w-28" aria-hidden="true" />
        )}

        <div className="text-xs text-[#9A7866] font-editorial uppercase tracking-wider font-medium">
          Chapter 03 of 07 · Moments in Motion ♡
        </div>

        {onNextPage && (
          <button
            onClick={onNextPage}
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-[#693D50] hover:bg-[#573142] text-[#FFF8ED] text-sm font-medium shadow-sm hover:shadow-md transition-all border border-[#C7A66A]/30 cursor-pointer"
            aria-label="Go to There's No One Else in My Heart chapter"
          >
            <span>Next: No One Else ♡</span>
          </button>
        )}
      </div>
    </section>
  );
};
