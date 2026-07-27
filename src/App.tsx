import React, { useState, useEffect } from 'react';
import { 
  getSavedSessions, 
  loadUserSessionsFromFirestore, 
  loadUserStatsFromFirestore, 
  saveSession, 
  deleteSession, 
  getUserStats, 
  resetAllAppProgress,
  saveUserProfileInFirestore,
  DEFAULT_USER_STATS
} from './lib/storage';
import { auth, onAuthStateChanged, User } from './lib/firebase';
import { StudySession, UserStats } from './types';
import { Header } from './components/Header';
import { StudyMaterialUpload } from './components/StudyMaterialUpload';
import { StudyNotesView } from './components/StudyNotesView';
import { AITutor } from './components/AITutor';
import { PracticeModule } from './components/PracticeModule';
import { StudyHistory } from './components/StudyHistory';
import { AuthModal } from './components/AuthModal';
import { PricingModal } from './components/PricingModal';
import { BottomNav } from './components/BottomNav';

import { SAMPLE_SESSIONS } from './data/sampleMaterials';

export default function App() {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [sessions, setSessions] = useState<StudySession[]>([]);
  const [userStats, setUserStats] = useState<UserStats>(DEFAULT_USER_STATS);
  const [activeSession, setActiveSession] = useState<StudySession | null>(null);
  const [activeView, setActiveView] = useState<'upload' | 'notes' | 'tutor' | 'practice' | 'history'>('upload');
  const [practiceSubTab, setPracticeSubTab] = useState<'flashcards' | 'quiz' | 'recall'>('flashcards');
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [isPricingModalOpen, setIsPricingModalOpen] = useState(false);
  const [isLoadingAuth, setIsLoadingAuth] = useState(true);

  // Notes page state for floating pagination bar
  const [notesPageInfo, setNotesPageInfo] = useState<{
    currentPage: number;
    totalPages: number;
    pageTitle: string;
    onNextPage: () => void;
    onPrevPage: () => void;
  } | undefined>(undefined);

  // Subscribe to Firebase auth state
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setCurrentUser(user);
      setIsLoadingAuth(false);

      if (user) {
        // Save account details in Firestore
        await saveUserProfileInFirestore(user);

        // Load authenticated user data from Firestore (and migrate guest session if new account)
        const loadedSessions = await loadUserSessionsFromFirestore(user.uid);
        const loadedStats = await loadUserStatsFromFirestore(user.uid);
        setSessions(loadedSessions);
        setUserStats(loadedStats);

        if (loadedSessions.length > 0) {
          setActiveSession(loadedSessions[0]);
        } else {
          setActiveSession(null);
          setActiveView('upload');
        }
      } else {
        // Guest mode - load from local storage
        const loaded = getSavedSessions();
        setSessions(loaded);
        setUserStats(getUserStats());
        if (loaded.length > 0) {
          setActiveSession(loaded[0]);
        } else {
          setActiveSession(null);
          setActiveView('upload');
        }
      }
    });

    return () => unsubscribe();
  }, []);

  const refreshData = async () => {
    if (currentUser) {
      const loaded = await loadUserSessionsFromFirestore(currentUser.uid);
      const stats = await loadUserStatsFromFirestore(currentUser.uid);
      setSessions(loaded);
      setUserStats(stats);
    } else {
      const loaded = getSavedSessions();
      setSessions(loaded);
      setUserStats(getUserStats());
    }
  };

  const handleSessionCreated = async (newSession: StudySession) => {
    await saveSession(newSession, currentUser?.uid);
    setActiveSession(newSession);
    setActiveView('notes');
    await refreshData();
  };

  const handleSelectSample = async (sampleSession: StudySession) => {
    await saveSession(sampleSession, currentUser?.uid);
    setActiveSession(sampleSession);
    setActiveView('notes');
    await refreshData();
  };

  const handleUpdateSession = async (updatedSession: StudySession) => {
    await saveSession(updatedSession, currentUser?.uid);
    setActiveSession(updatedSession);
    setSessions(prev => prev.map(s => s.id === updatedSession.id ? updatedSession : s));
    await refreshData();
  };

  const handleDeleteSession = async (id: string) => {
    const remaining = await deleteSession(id, currentUser?.uid);
    setSessions(remaining);
    if (activeSession?.id === id) {
      if (remaining.length > 0) {
        setActiveSession(remaining[0]);
      } else {
        setActiveSession(null);
        setActiveView('upload');
      }
    }
    await refreshData();
  };

  const handleResetProgress = async () => {
    await resetAllAppProgress(currentUser?.uid);
    setSessions([]);
    setUserStats(DEFAULT_USER_STATS);
    setActiveSession(null);
    setActiveView('upload');
    await refreshData();
  };

  const handleNewSessionTrigger = () => {
    setActiveView('upload');
  };

  const currentDisplaySession = activeSession || (sessions.length > 0 ? sessions[0] : null);

  const handleNavigate = (view: 'upload' | 'notes' | 'tutor' | 'practice' | 'history', subTab?: 'flashcards' | 'quiz' | 'recall') => {
    if (subTab) {
      setPracticeSubTab(subTab);
    }

    if (!currentDisplaySession && view !== 'upload' && view !== 'history') {
      setActiveView('upload');
      return;
    }

    if (!activeSession && currentDisplaySession) {
      setActiveSession(currentDisplaySession);
    }

    setActiveView(view);
  };

  return (
    <div className="min-h-full flex flex-col bg-slate-950 text-slate-100 selection:bg-indigo-500 selection:text-white relative">
      
      {/* Header Bar */}
      <Header
        stats={userStats}
        currentUser={currentUser}
        activeView={activeView}
        setActiveView={(v) => handleNavigate(v)}
        hasActiveSession={Boolean(currentDisplaySession)}
        onNewSession={handleNewSessionTrigger}
        onRefreshData={refreshData}
        onOpenAuth={() => setIsAuthModalOpen(true)}
        onOpenPricing={() => setIsPricingModalOpen(true)}
      />

      {/* Main View Container */}
      <main className="flex-1 pb-28">
        {activeView === 'upload' && (
          <StudyMaterialUpload
            onSessionCreated={handleSessionCreated}
            userStats={userStats}
            onOpenPricing={() => setIsPricingModalOpen(true)}
            userId={currentUser?.uid}
          />
        )}

        {activeView === 'notes' && (
          currentDisplaySession ? (
            <StudyNotesView
              notes={currentDisplaySession.notes}
              imagePreviewUrl={currentDisplaySession.imagePreviewUrl}
              onOpenTutor={() => handleNavigate('tutor')}
              onOpenPractice={() => handleNavigate('practice', 'flashcards')}
              onPageChange={setNotesPageInfo}
              onNavigate={handleNavigate}
            />
          ) : (
            <StudyMaterialUpload
              onSessionCreated={handleSessionCreated}
              userStats={userStats}
              onOpenPricing={() => setIsPricingModalOpen(true)}
              userId={currentUser?.uid}
            />
          )
        )}

        {activeView === 'tutor' && (
          currentDisplaySession ? (
            <AITutor
              session={currentDisplaySession}
              onUpdateSession={handleUpdateSession}
              onNavigate={handleNavigate}
              userStats={userStats}
              onOpenPricing={() => setIsPricingModalOpen(true)}
              userId={currentUser?.uid}
            />
          ) : (
            <StudyMaterialUpload
              onSessionCreated={handleSessionCreated}
              userStats={userStats}
              onOpenPricing={() => setIsPricingModalOpen(true)}
              userId={currentUser?.uid}
            />
          )
        )}

        {activeView === 'practice' && (
          currentDisplaySession ? (
            <PracticeModule
              session={currentDisplaySession}
              onUpdateSession={handleUpdateSession}
              initialTab={practiceSubTab}
              onNavigate={handleNavigate}
            />
          ) : (
            <StudyMaterialUpload
              onSessionCreated={handleSessionCreated}
              userStats={userStats}
              onOpenPricing={() => setIsPricingModalOpen(true)}
              userId={currentUser?.uid}
            />
          )
        )}

        {activeView === 'history' && (
          <StudyHistory
            sessions={sessions}
            onSelectSession={(sess) => {
              setActiveSession(sess);
              setActiveView('notes');
            }}
            onDeleteSession={handleDeleteSession}
            onNewSession={handleNewSessionTrigger}
            onNavigate={handleNavigate}
          />
        )}
      </main>

      {/* Floating Glassmorphism Bottom Navigation Dock */}
      <BottomNav
        activeView={activeView}
        practiceSubTab={practiceSubTab}
        setActiveView={(v) => handleNavigate(v)}
        onSelectPracticeSubTab={(tab) => handleNavigate('practice', tab)}
        hasActiveSession={Boolean(currentDisplaySession)}
        onNewSession={handleNewSessionTrigger}
        stats={userStats}
        currentUser={currentUser}
        onOpenAuth={() => setIsAuthModalOpen(true)}
        notesPageInfo={activeView === 'notes' ? notesPageInfo : undefined}
      />

      {/* Auth & Private Space Modal */}
      <AuthModal
        currentUser={currentUser}
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        onResetProgress={handleResetProgress}
      />

      {/* Premium Membership Pro Pricing Modal */}
      <PricingModal
        isOpen={isPricingModalOpen}
        onClose={() => setIsPricingModalOpen(false)}
        userStats={userStats}
        onStatsUpdated={(newStats) => setUserStats(newStats)}
        userId={currentUser?.uid}
      />

      {/* Minimal Footer */}
      <footer className="py-4 border-t border-slate-900 bg-slate-950 text-center text-[11px] text-slate-500 mb-16">
        <p className="font-medium text-slate-400">KeyFlow AI — Modern Interactive Learning Workspace</p>
      </footer>

    </div>
  );
}
