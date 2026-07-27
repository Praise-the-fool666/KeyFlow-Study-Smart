import React from 'react';
import { 
  History, 
  BookOpen, 
  Sparkles, 
  Layers, 
  HelpCircle, 
  PlusCircle, 
  ChevronLeft,
  ChevronRight,
  BrainCircuit
} from 'lucide-react';
import { UserStats } from '../types';
import { User } from '../lib/firebase';

interface BottomNavProps {
  activeView: 'upload' | 'notes' | 'tutor' | 'practice' | 'history';
  practiceSubTab?: 'flashcards' | 'quiz' | 'recall';
  setActiveView: (view: 'upload' | 'notes' | 'tutor' | 'practice' | 'history') => void;
  onSelectPracticeSubTab?: (tab: 'flashcards' | 'quiz' | 'recall') => void;
  hasActiveSession: boolean;
  onNewSession: () => void;
  stats: UserStats;
  currentUser: User | null;
  onOpenAuth: () => void;
  notesPageInfo?: {
    currentPage: number;
    totalPages: number;
    onNextPage: () => void;
    onPrevPage: () => void;
    pageTitle: string;
  };
}

export const BottomNav: React.FC<BottomNavProps> = ({
  activeView,
  practiceSubTab = 'flashcards',
  setActiveView,
  onSelectPracticeSubTab,
  hasActiveSession,
  onNewSession,
  stats,
  currentUser,
  onOpenAuth,
  notesPageInfo,
}) => {

  const handleNavClick = (view: 'upload' | 'notes' | 'tutor' | 'practice' | 'history', subTab?: 'flashcards' | 'quiz' | 'recall') => {
    if (view === 'practice' && subTab && onSelectPracticeSubTab) {
      onSelectPracticeSubTab(subTab);
    }
    setActiveView(view);
  };

  return (
    <div className="fixed bottom-3 left-0 right-0 z-50 px-2 sm:px-6 pointer-events-none flex flex-col items-center gap-2">
      
      {/* Optional Page Pagination Banner for Study Notes View */}
      {activeView === 'notes' && notesPageInfo && notesPageInfo.totalPages > 1 && (
        <div className="pointer-events-auto bg-slate-900/95 backdrop-blur-xl border border-indigo-500/40 shadow-2xl rounded-2xl px-4 py-2 flex items-center justify-between gap-4 max-w-md w-full animate-fade-in text-xs border-indigo-500/30">
          <button
            onClick={notesPageInfo.onPrevPage}
            disabled={notesPageInfo.currentPage === 1}
            className={`flex items-center gap-1 font-bold px-2.5 py-1 rounded-xl transition-colors ${
              notesPageInfo.currentPage === 1
                ? 'text-slate-600 cursor-not-allowed'
                : 'text-indigo-300 hover:bg-slate-800'
            }`}
          >
            <ChevronLeft className="h-4 w-4" />
            <span className="hidden sm:inline">Prev</span>
          </button>

          <div className="text-center min-w-0">
            <span className="text-[10px] uppercase font-bold text-indigo-400 tracking-wider block">
              Page {notesPageInfo.currentPage} of {notesPageInfo.totalPages}
            </span>
            <p className="font-semibold text-white truncate text-xs">
              {notesPageInfo.pageTitle}
            </p>
          </div>

          <button
            onClick={notesPageInfo.onNextPage}
            disabled={notesPageInfo.currentPage === notesPageInfo.totalPages}
            className={`flex items-center gap-1 font-bold px-2.5 py-1 rounded-xl transition-colors ${
              notesPageInfo.currentPage === notesPageInfo.totalPages
                ? 'text-slate-600 cursor-not-allowed'
                : 'text-indigo-300 hover:bg-slate-800'
            }`}
          >
            <span className="hidden sm:inline">Next</span>
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Main Glassmorphism Floating Dock */}
      <nav className="pointer-events-auto max-w-3xl w-full bg-slate-900/95 backdrop-blur-2xl border border-slate-800/90 shadow-2xl shadow-indigo-950/80 rounded-2xl sm:rounded-3xl p-1.5 flex items-center justify-between gap-1 sm:gap-1.5">
        
        {/* 1. Library Navigation Button */}
        <button
          onClick={() => handleNavClick('history')}
          className={`flex-1 flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-1.5 py-2 px-2 rounded-xl text-xs font-bold transition-all ${
            activeView === 'history'
              ? 'bg-gradient-to-r from-indigo-600 to-indigo-700 text-white shadow-lg shadow-indigo-600/30 ring-1 ring-indigo-400/30'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/70'
          }`}
        >
          <History className="h-4 w-4 shrink-0 text-indigo-400" />
          <span className="text-[10px] sm:text-xs">Library</span>
        </button>

        {/* 2. Study Notes Navigation Button */}
        <button
          onClick={() => handleNavClick('notes')}
          className={`flex-1 flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-1.5 py-2 px-2 rounded-xl text-xs font-bold transition-all ${
            activeView === 'notes'
              ? 'bg-gradient-to-r from-indigo-600 to-indigo-700 text-white shadow-lg shadow-indigo-600/30 ring-1 ring-indigo-400/30'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/70'
          }`}
        >
          <BookOpen className="h-4 w-4 shrink-0 text-cyan-400" />
          <span className="text-[10px] sm:text-xs">Notes</span>
        </button>

        {/* 3. AI Tutor Navigation Button */}
        <button
          onClick={() => handleNavClick('tutor')}
          className={`flex-1 flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-1.5 py-2 px-2 rounded-xl text-xs font-bold transition-all ${
            activeView === 'tutor'
              ? 'bg-gradient-to-r from-indigo-600 to-indigo-700 text-white shadow-lg shadow-indigo-600/30 ring-1 ring-cyan-400/40'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/70'
          }`}
        >
          <Sparkles className="h-4 w-4 shrink-0 text-cyan-300" />
          <span className="text-[10px] sm:text-xs">AI Tutor</span>
        </button>

        {/* 4. Flashcards / Active Recall Navigation Button */}
        <button
          onClick={() => handleNavClick('practice', 'flashcards')}
          className={`flex-1 flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-1.5 py-2 px-2 rounded-xl text-xs font-bold transition-all ${
            activeView === 'practice' && practiceSubTab === 'flashcards'
              ? 'bg-gradient-to-r from-indigo-600 to-indigo-700 text-white shadow-lg shadow-indigo-600/30 ring-1 ring-indigo-400/30'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/70'
          }`}
        >
          <Layers className="h-4 w-4 shrink-0 text-amber-400" />
          <span className="text-[10px] sm:text-xs">Cards</span>
        </button>

        {/* 5. Practice Quiz Navigation Button */}
        <button
          onClick={() => handleNavClick('practice', 'quiz')}
          className={`flex-1 flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-1.5 py-2 px-2 rounded-xl text-xs font-bold transition-all ${
            activeView === 'practice' && practiceSubTab === 'quiz'
              ? 'bg-gradient-to-r from-indigo-600 to-indigo-700 text-white shadow-lg shadow-indigo-600/30 ring-1 ring-emerald-400/30'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/70'
          }`}
        >
          <HelpCircle className="h-4 w-4 shrink-0 text-emerald-400" />
          <span className="text-[10px] sm:text-xs">Quiz</span>
        </button>

        {/* 6. + New Material Upload Button */}
        <button
          onClick={onNewSession}
          className={`flex-1 flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-1.5 py-2 px-2 rounded-xl text-xs font-extrabold transition-all ${
            activeView === 'upload'
              ? 'bg-gradient-to-r from-cyan-500 to-indigo-600 text-white shadow-lg shadow-cyan-500/20'
              : 'bg-indigo-600/30 hover:bg-indigo-600/50 text-cyan-300 border border-indigo-500/40'
          }`}
        >
          <PlusCircle className="h-4 w-4 shrink-0" />
          <span className="text-[10px] sm:text-xs">+ Analyze</span>
        </button>

      </nav>
    </div>
  );
};
