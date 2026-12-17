/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { FloatingPetals } from './components/FloatingPetals';
import { HeartCursorTrail } from './components/HeartCursorTrail';
import { OpeningEnvelope } from './components/OpeningEnvelope';
import { LoveLetter } from './components/LoveLetter';
import { NotesSection } from './components/NotesSection';
import { ProposalSection } from './components/ProposalSection';
import { NoOneElseSection } from './components/NoOneElseSection';
import { StartOverSection } from './components/StartOverSection';
import { TriundPrayerSection } from './components/TriundPrayerSection';
import { HerGardenSection } from './components/HerGardenSection';
import { PrivacyNoticeModal } from './components/PrivacyNoticeModal';
import { OwnerDashboardModal, OwnerDashboardTab } from './components/OwnerDashboardModal';
import { DesktopModePhoneBanner } from './components/DesktopModePhoneBanner';
import { WelcomeDisclaimer } from './components/WelcomeDisclaimer';
import { DiaryNote } from './types/notes';
import { loadNotesFromStorage, saveNotesToStorage } from './services/notesStorage';
import { romanticAudio } from './services/soundtrack';
import { testFirestoreConnection } from './firebase';

export type AppPage =
  | 'home'
  | 'letter'
  | 'notes'
  | 'no-one-else'
  | 'start-over'
  | 'triund-prayer'
  | 'her-garden'
  | 'questions';

export default function App() {
  const [showWelcomeDisclaimer, setShowWelcomeDisclaimer] = useState(true);
  const [isEnvelopeOpen, setIsEnvelopeOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState<AppPage>(() => {
    if (typeof window !== 'undefined') {
      const hash = window.location.hash.replace('#', '').toLowerCase();
      if (hash === 'letter' || hash === 'letter-section') return 'letter';
      if (hash === 'notes' || hash === 'notes-section' || hash === 'notes-shared' || hash === 'notes-private') return 'notes';
      if (hash === 'no-one-else' || hash === 'no-one-else-section' || hash === 'theres-no-one-else') return 'no-one-else';
      if (hash === 'start-over' || hash === 'start-over-section' || hash === 'lets-start-over') return 'start-over';
      if (hash === 'triund-prayer' || hash === 'triund-prayer-section' || hash === 'triund' || hash === 'prayer' || hash === 'hanuman-prayer') return 'triund-prayer';
      if (hash === 'her-garden' || hash === 'her-garden-section' || hash === 'garden') return 'her-garden';
      if (hash === 'questions' || hash === 'proposal' || hash === 'proposal-section') return 'questions';
    }
    return 'home';
  });

  const [notes, setNotes] = useState<DiaryNote[]>([]);
  const isOwnerMode = false; // Pure visitor presentation experience for Ekta
  const [notesTab, setNotesTab] = useState<'shared' | 'private'>('shared');
  const [isPrivacyNoticeOpen, setIsPrivacyNoticeOpen] = useState(false);
  const [isOwnerDashboardOpen, setIsOwnerDashboardOpen] = useState(false);
  const [ownerDashboardInitialTab, setOwnerDashboardInitialTab] = useState<OwnerDashboardTab>('status');
  const [triundMediaRefreshKey, setTriundMediaRefreshKey] = useState(0);
  const [storageError, setStorageError] = useState<string | null>(null);

  // Initialize notes from browser localStorage and setup background audio listener
  useEffect(() => {
    const { notes: loadedNotes, error } = loadNotesFromStorage();
    setNotes(loadedNotes);
    if (error) {
      setStorageError(error);
    }
    // Verify Firestore connectivity on startup
    void testFirestoreConnection();

    // Discreet owner access via query string (?owner=true or ?admin=true)
    if (typeof window !== 'undefined' && (window.location.search.includes('owner=') || window.location.search.includes('admin='))) {
      setIsOwnerDashboardOpen(true);
    }
  }, []);

  // Listen for browser back / forward hash changes
  useEffect(() => {
    const handleHashChange = () => {
      const hash = window.location.hash.replace('#', '').toLowerCase();
      if (hash === 'letter' || hash === 'letter-section') setCurrentPage('letter');
      else if (hash === 'notes' || hash === 'notes-section' || hash === 'notes-shared') {
        setCurrentPage('notes');
        setNotesTab('shared');
      } else if (hash === 'notes-private') {
        setCurrentPage('notes');
        setNotesTab('private');
      } else if (hash === 'no-one-else' || hash === 'no-one-else-section' || hash === 'theres-no-one-else') setCurrentPage('no-one-else');
      else if (hash === 'start-over' || hash === 'start-over-section' || hash === 'lets-start-over') setCurrentPage('start-over');
      else if (hash === 'triund-prayer' || hash === 'triund-prayer-section' || hash === 'triund' || hash === 'prayer' || hash === 'hanuman-prayer') setCurrentPage('triund-prayer');
      else if (hash === 'her-garden' || hash === 'her-garden-section' || hash === 'garden') setCurrentPage('her-garden');
      else if (hash === 'questions' || hash === 'proposal' || hash === 'proposal-section') setCurrentPage('questions');
      else if (hash === 'home' || hash === 'envelope-section' || hash === '') setCurrentPage('home');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    window.addEventListener('hashchange', handleHashChange);
    window.addEventListener('popstate', handleHashChange);
    return () => {
      window.removeEventListener('hashchange', handleHashChange);
      window.removeEventListener('popstate', handleHashChange);
    };
  }, []);

  // When Ekta arrives at Questions, play Dil Se Dil at 15% volume
  useEffect(() => {
    if (currentPage === 'questions') {
      romanticAudio.playForChapter6().catch(() => {});
    }
  }, [currentPage]);

  // Global Keyboard Navigation for PC and TV remote number keys (1 to 8)
  // + Secret Developer Shortcut: Ctrl + Shift + D (or Cmd + Shift + D)
  useEffect(() => {
    const handleGlobalKey = (e: KeyboardEvent) => {
      // Secret owner dashboard toggle
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === 'd') {
        e.preventDefault();
        setOwnerDashboardInitialTab('status');
        setIsOwnerDashboardOpen((prev) => !prev);
        return;
      }

      const target = e.target as HTMLElement | null;
      if (target?.closest('input, textarea, select, [contenteditable="true"]')) {
        return;
      }

      if (e.key === '1') navigateToPage('home');
      else if (e.key === '2') navigateToPage('letter');
      else if (e.key === '3') navigateToPage('notes', 'shared');
      else if (e.key === '4') navigateToPage('no-one-else');
      else if (e.key === '5') navigateToPage('start-over');
      else if (e.key === '6') navigateToPage('triund-prayer');
      else if (e.key === '7') navigateToPage('her-garden');
      else if (e.key === '8') navigateToPage('questions');
    };

    window.addEventListener('keydown', handleGlobalKey);
    return () => window.removeEventListener('keydown', handleGlobalKey);
  }, []);

  // Update notes in state and persist to localStorage
  const handleUpdateNotes = (newNotes: DiaryNote[]) => {
    setNotes(newNotes);
    const { success, error } = saveNotesToStorage(newNotes);
    if (!success && error) {
      setStorageError(error);
    } else {
      setStorageError(null);
    }
  };

  // Dedicated Page Switcher
  const navigateToPage = (target: AppPage | string, targetNotesTab?: 'shared' | 'private') => {
    let resolvedPage: AppPage = 'home';

    if (target === 'envelope-section' || target === 'home') resolvedPage = 'home';
    else if (target === 'letter-section' || target === 'letter') resolvedPage = 'letter';
    else if (target === 'notes-section' || target === 'notes' || target === 'notes-shared' || target === 'notes-private') resolvedPage = 'notes';
    else if (target === 'no-one-else-section' || target === 'no-one-else' || target === 'theres-no-one-else') resolvedPage = 'no-one-else';
    else if (target === 'start-over-section' || target === 'start-over' || target === 'lets-start-over') resolvedPage = 'start-over';
    else if (target === 'triund-prayer-section' || target === 'triund-prayer' || target === 'triund' || target === 'prayer' || target === 'hanuman-prayer') resolvedPage = 'triund-prayer';
    else if (target === 'her-garden-section' || target === 'her-garden' || target === 'garden') resolvedPage = 'her-garden';
    else if (target === 'proposal-section' || target === 'questions' || target === 'proposal') resolvedPage = 'questions';

    setCurrentPage(resolvedPage);

    if (targetNotesTab) {
      setNotesTab(targetNotesTab);
    } else if (target === 'notes-private') {
      setNotesTab('private');
    } else if (target === 'notes-shared') {
      setNotesTab('shared');
    }

    // Update URL hash for clean bookmarking & browser back/forward history
    const targetHash = resolvedPage === 'home' ? '' : resolvedPage;
    if (window.location.hash.replace('#', '') !== targetHash) {
      window.history.pushState(null, '', targetHash ? `#${targetHash}` : window.location.pathname);
    }

    // Always scroll smoothly to the top of the newly displayed dedicated page
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen w-full max-w-full overflow-x-hidden bg-[#FFF8ED] text-[#693D50] relative flex flex-col font-sans selection:bg-[#F4DDE1] selection:text-[#693D50]">
      {/* Cinematic Welcome Disclaimer Screen */}
      {showWelcomeDisclaimer && (
        <WelcomeDisclaimer onContinue={() => setShowWelcomeDisclaimer(false)} />
      )}

      {!showWelcomeDisclaimer && (
        <>
          {/* Floating Petals and Romantic Sparkles */}
          <FloatingPetals />

          {/* Romantic Custom Cursor Heart Trail */}
          <HeartCursorTrail />

          {/* Storage Warning Banner if localStorage is inaccessible */}
          {storageError && (
            <div className="bg-amber-50 border-b border-amber-200 px-4 py-2 text-xs text-amber-800 text-center">
              {storageError}
            </div>
          )}

          {/* Notification banner if phone browser is forcing desktop mode */}
          <DesktopModePhoneBanner />

          {/* Main Experience Content: Render ONLY the Dedicated Page */}
          <main className="flex-1 animate-in fade-in duration-300">
            {/* DEDICATED PAGE 1: Home */}
            {currentPage === 'home' && (
              <OpeningEnvelope
                isOpen={isEnvelopeOpen}
                onOpen={() => setIsEnvelopeOpen(true)}
                onLetterRevealed={() => navigateToPage('letter')}
              />
            )}

            {/* DEDICATED PAGE 2: My Letter */}
            {currentPage === 'letter' && (
              <LoveLetter
                onContinueStory={() => navigateToPage('notes', 'shared')}
                onPrevSection={() => navigateToPage('home')}
              />
            )}

            {/* DEDICATED PAGE 3: Moments in Motion ♡ */}
            {currentPage === 'notes' && (
              <NotesSection
                notes={notes}
                isOwnerMode={isOwnerMode}
                onUpdateNotes={handleUpdateNotes}
                activeTab={notesTab}
                onTabChange={(tab) => setNotesTab(tab)}
                onSwitchToOwnerMode={() => {}}
                onNextPage={() => navigateToPage('no-one-else')}
                onPrevPage={() => navigateToPage('letter')}
              />
            )}

            {/* DEDICATED PAGE 4: There's No One Else in My Heart ♡ */}
            {currentPage === 'no-one-else' && (
              <NoOneElseSection
                onNextPage={() => navigateToPage('start-over')}
                onPrevPage={() => navigateToPage('notes', 'shared')}
              />
            )}

            {/* DEDICATED PAGE 5: Let's Start Over ♡ */}
            {currentPage === 'start-over' && (
              <StartOverSection
                onNextPage={() => navigateToPage('triund-prayer')}
                onPrevPage={() => navigateToPage('no-one-else')}
              />
            )}

            {/* DEDICATED PAGE 6: A Little Prayer, A Lot of Love (Triund & Hanuman Dada Letter) */}
            {currentPage === 'triund-prayer' && (
              <TriundPrayerSection
                onNextPage={() => navigateToPage('her-garden')}
                onPrevPage={() => navigateToPage('start-over')}
                onOpenAdminUpload={() => {
                  setOwnerDashboardInitialTab('triund');
                  setIsOwnerDashboardOpen(true);
                }}
                mediaRefreshKey={triundMediaRefreshKey}
              />
            )}

            {/* DEDICATED PAGE 7: For Ekta — A Garden That Never Wilts */}
            {currentPage === 'her-garden' && (
              <HerGardenSection
                onNextPage={() => navigateToPage('questions')}
                onPrevPage={() => navigateToPage('triund-prayer')}
              />
            )}

            {/* DEDICATED PAGE 8: Questions */}
            {currentPage === 'questions' && (
              <ProposalSection
                onBackToLetter={() => navigateToPage('letter')}
                onPrevPage={() => navigateToPage('her-garden')}
                onGoHome={() => navigateToPage('home')}
              />
            )}
          </main>

          {/* Privacy Notice Modal */}
          <PrivacyNoticeModal
            isOpen={isPrivacyNoticeOpen}
            onClose={() => setIsPrivacyNoticeOpen(false)}
          />

          {/* Owner's Dashboard Modal */}
          <OwnerDashboardModal
            isOpen={isOwnerDashboardOpen}
            onClose={() => setIsOwnerDashboardOpen(false)}
            initialTab={ownerDashboardInitialTab}
            onTriundMediaUpdated={() => setTriundMediaRefreshKey((k) => k + 1)}
          />
        </>
      )}
    </div>
  );
}
