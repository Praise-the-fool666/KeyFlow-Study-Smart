import React, { useState } from 'react';
import { 
  Sparkles, 
  Flame, 
  BookOpen, 
  PlusCircle, 
  BarChart3, 
  Download, 
  Upload, 
  Check, 
  BrainCircuit,
  History,
  User as UserIcon,
  ShieldCheck,
  Crown,
  Zap
} from 'lucide-react';
import { UserStats } from '../types';
import { exportDataAsJSON, importDataFromJSON } from '../lib/storage';
import { User } from '../lib/firebase';

interface HeaderProps {
  stats: UserStats;
  currentUser: User | null;
  activeView: 'upload' | 'notes' | 'tutor' | 'practice' | 'history';
  setActiveView: (view: 'upload' | 'notes' | 'tutor' | 'practice' | 'history') => void;
  hasActiveSession: boolean;
  onNewSession: () => void;
  onRefreshData: () => void;
  onOpenAuth: () => void;
  onOpenPricing: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  stats,
  currentUser,
  activeView,
  setActiveView,
  hasActiveSession,
  onNewSession,
  onRefreshData,
  onOpenAuth,
  onOpenPricing,
}) => {
  const [showStatsModal, setShowStatsModal] = useState(false);
  const [importStatus, setImportStatus] = useState<'idle' | 'success' | 'error'>('idle');

  const handleExport = () => {
    const jsonString = exportDataAsJSON();
    const blob = new Blob([jsonString], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `keyflow_ai_study_backup_${new Date().toISOString().split('T')[0]}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      const ok = importDataFromJSON(content, currentUser?.uid);
      if (ok) {
        setImportStatus('success');
        onRefreshData();
        setTimeout(() => setImportStatus('idle'), 3000);
      } else {
        setImportStatus('error');
        setTimeout(() => setImportStatus('idle'), 3000);
      }
    };
    reader.readAsText(file);
  };

  return (
    <header className="sticky top-0 z-40 bg-slate-900/90 backdrop-blur-md border-b border-slate-800 px-4 lg:px-8 py-3.5 shadow-lg">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center md:justify-between gap-3">
        
        {/* Brand & Logo */}
        <div className="flex items-center justify-between">
          <div 
            onClick={() => setActiveView('history')}
            className="flex items-center gap-2.5 cursor-pointer group select-none"
          >
            <div className="h-10 w-10 rounded-xl bg-gradient-to-tr from-indigo-600 via-indigo-500 to-cyan-400 p-0.5 shadow-md shadow-indigo-500/20 group-hover:scale-105 transition-transform">
              <div className="h-full w-full bg-slate-950 rounded-[10px] flex items-center justify-center">
                <BrainCircuit className="h-5 w-5 text-indigo-400 group-hover:text-cyan-300 transition-colors" />
              </div>
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-display font-extrabold text-xl tracking-tight bg-gradient-to-r from-white via-slate-100 to-indigo-200 bg-clip-text text-transparent">
                  KeyFlow
                </span>
                <span className="px-1.5 py-0.5 rounded text-[10px] font-bold tracking-wider bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 uppercase">
                  AI
                </span>
              </div>
              <p className="text-xs text-slate-400 hidden sm:block">Transform study material into active knowledge</p>
            </div>
          </div>

          {/* Mobile Right Controls: Auth + Mobile Stats Toggle */}
          <div className="flex items-center gap-2 md:hidden">
            <button
              onClick={onOpenPricing}
              className={`px-2.5 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1 cursor-pointer ${
                stats.isPro
                  ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                  : 'bg-gradient-to-r from-indigo-500 to-cyan-500 text-white shadow-sm'
              }`}
            >
              <Crown className="h-3.5 w-3.5" />
              <span>{stats.isPro ? 'Pro' : '$2/wk'}</span>
            </button>

            <button
              onClick={onOpenAuth}
              className="p-2 rounded-xl bg-slate-800 border border-slate-700 text-indigo-300 flex items-center gap-1.5 text-xs font-bold"
            >
              {currentUser?.photoURL ? (
                <img src={currentUser.photoURL} alt="User" className="h-5 w-5 rounded-full" />
              ) : (
                <UserIcon className="h-4 w-4" />
              )}
              <span className="max-w-[70px] truncate">{currentUser ? (currentUser.displayName || 'Space') : 'Sign In'}</span>
            </button>

            <button
              onClick={() => setShowStatsModal(!showStatsModal)}
              className="p-2 rounded-lg bg-slate-800 text-slate-300 hover:text-white"
            >
              <BarChart3 className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Navigation Tabs & Actions */}
        <div className="flex items-center justify-between md:justify-end gap-2 overflow-x-auto pb-1 md:pb-0">
          
          {/* Main Views Toggle */}
          <div className="flex items-center p-1 bg-slate-800/80 rounded-xl border border-slate-700/60">
            <button
              onClick={() => setActiveView('history')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                activeView === 'history'
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-700/50'
              }`}
            >
              <History className="h-3.5 w-3.5" />
              <span>My Library</span>
            </button>

            {hasActiveSession && (
              <>
                <button
                  onClick={() => setActiveView('notes')}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                    activeView === 'notes'
                      ? 'bg-indigo-600 text-white shadow-sm'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-slate-700/50'
                  }`}
                >
                  <BookOpen className="h-3.5 w-3.5" />
                  <span>Study Notes</span>
                </button>

                <button
                  onClick={() => setActiveView('tutor')}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                    activeView === 'tutor'
                      ? 'bg-indigo-600 text-white shadow-sm'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-slate-700/50'
                  }`}
                >
                  <Sparkles className="h-3.5 w-3.5 text-cyan-300" />
                  <span>AI Tutor</span>
                </button>

                <button
                  onClick={() => setActiveView('practice')}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                    activeView === 'practice'
                      ? 'bg-indigo-600 text-white shadow-sm'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-slate-700/50'
                  }`}
                >
                  <BrainCircuit className="h-3.5 w-3.5" />
                  <span>Practice Suite</span>
                </button>
              </>
            )}
          </div>

          {/* New Session Button */}
          <button
            onClick={onNewSession}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-gradient-to-r from-indigo-500 to-indigo-600 hover:from-indigo-600 hover:to-indigo-700 text-white text-xs font-semibold shadow-md shadow-indigo-600/20 transition-all hover:scale-[1.02] active:scale-[0.98] whitespace-nowrap"
          >
            <PlusCircle className="h-4 w-4" />
            <span>+ New Material</span>
          </button>

          {/* Desktop Auth & Streak Controls */}
          <div className="hidden md:flex items-center gap-2 pl-2 border-l border-slate-800">
            {/* Pro Badge / Upgrade Button */}
            <button
              onClick={onOpenPricing}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all shadow-sm cursor-pointer ${
                stats.isPro
                  ? 'bg-gradient-to-r from-amber-500/20 to-indigo-500/20 border border-amber-500/40 text-amber-300 hover:border-amber-400'
                  : 'bg-gradient-to-r from-indigo-600 via-indigo-500 to-cyan-500 hover:from-indigo-500 hover:to-cyan-400 text-white shadow-indigo-500/20 animate-pulse-glow'
              }`}
            >
              <Crown className={`h-3.5 w-3.5 ${stats.isPro ? 'text-amber-400 fill-amber-400/30' : 'text-amber-300'}`} />
              <span>{stats.isPro ? 'Pro Active' : 'Upgrade $2/wk'}</span>
            </button>

            {/* User Auth Button */}
            <button
              onClick={onOpenAuth}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-xl border text-xs font-semibold transition-all ${
                currentUser
                  ? 'bg-indigo-950/70 border-indigo-500/40 text-indigo-200 hover:bg-indigo-900/80'
                  : 'bg-slate-800/90 border-slate-700 text-slate-300 hover:text-white'
              }`}
            >
              {currentUser?.photoURL ? (
                <img src={currentUser.photoURL} alt="User avatar" className="h-4 w-4 rounded-full" />
              ) : (
                <ShieldCheck className="h-4 w-4 text-cyan-400" />
              )}
              <span>{currentUser ? (currentUser.displayName || currentUser.email?.split('@')[0] || 'Private Space') : 'Sign In'}</span>
            </button>

            {/* Streak Counter */}
            <div 
              onClick={() => setShowStatsModal(true)}
              className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-800/90 border border-slate-700/80 hover:border-slate-600 text-amber-400 text-xs font-semibold cursor-pointer transition-colors"
            >
              <Flame className="h-4 w-4 fill-amber-400 text-amber-500 animate-pulse" />
              <span>{stats.studyStreakDays} Day Streak</span>
            </div>

            <button
              onClick={() => setShowStatsModal(true)}
              className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white border border-slate-700/80 transition-colors"
              title="Study Statistics & Backup"
            >
              <BarChart3 className="h-4 w-4" />
            </button>
          </div>

        </div>
      </div>

      {/* Stats & Backup Modal */}
      {showStatsModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fade-in">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-5">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <BarChart3 className="h-5 w-5 text-indigo-400" />
                <h2 className="font-display font-bold text-lg text-white">Your Learning Dashboard</h2>
              </div>
              <button
                onClick={() => setShowStatsModal(false)}
                className="text-slate-400 hover:text-white text-sm px-2 py-1 rounded-md hover:bg-slate-800"
              >
                ✕
              </button>
            </div>

            {/* Streak & Key Stats */}
            <div className="grid grid-cols-2 gap-3">
              <div className="p-3.5 rounded-xl bg-gradient-to-br from-amber-500/10 to-amber-600/5 border border-amber-500/20 text-center">
                <Flame className="h-6 w-6 text-amber-400 mx-auto mb-1" />
                <p className="text-2xl font-extrabold text-white">{stats.studyStreakDays}</p>
                <p className="text-xs text-amber-300 font-medium">Day Study Streak</p>
              </div>

              <div className="p-3.5 rounded-xl bg-slate-800/60 border border-slate-700/60 text-center">
                <BookOpen className="h-6 w-6 text-indigo-400 mx-auto mb-1" />
                <p className="text-2xl font-extrabold text-white">{stats.totalMaterialsProcessed}</p>
                <p className="text-xs text-slate-400 font-medium">Materials Analyzed</p>
              </div>

              <div className="p-3.5 rounded-xl bg-slate-800/60 border border-slate-700/60 text-center">
                <BrainCircuit className="h-6 w-6 text-emerald-400 mx-auto mb-1" />
                <p className="text-2xl font-extrabold text-white">{stats.totalCardsMastered}</p>
                <p className="text-xs text-slate-400 font-medium">Flashcards Mastered</p>
              </div>

              <div className="p-3.5 rounded-xl bg-slate-800/60 border border-slate-700/60 text-center">
                <Sparkles className="h-6 w-6 text-cyan-400 mx-auto mb-1" />
                <p className="text-2xl font-extrabold text-white">{stats.totalQuizzesCompleted}</p>
                <p className="text-xs text-slate-400 font-medium">Quizzes Finished</p>
              </div>
            </div>

            {/* Quick Link to Auth / Reset */}
            <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between">
              <div>
                <p className="text-xs font-bold text-white">Private User Space</p>
                <p className="text-[11px] text-slate-400">
                  {currentUser ? `Linked to ${currentUser.email || 'Account'}` : 'Not signed in'}
                </p>
              </div>
              <button
                onClick={() => {
                  setShowStatsModal(false);
                  onOpenAuth();
                }}
                className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs"
              >
                {currentUser ? 'Manage Space' : 'Sign In'}
              </button>
            </div>

            {/* Backup & Restore */}
            <div className="space-y-2.5 pt-2 border-t border-slate-800">
              <p className="text-xs font-semibold uppercase text-slate-400 tracking-wider">Session Backup & Export</p>
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={handleExport}
                  className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-medium text-slate-200 transition-colors"
                >
                  <Download className="h-3.5 w-3.5 text-indigo-400" />
                  <span>Export Backup</span>
                </button>

                <label className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-medium text-slate-200 cursor-pointer transition-colors">
                  <Upload className="h-3.5 w-3.5 text-cyan-400" />
                  <span>Import JSON</span>
                  <input
                    type="file"
                    accept=".json"
                    onChange={handleImportFile}
                    className="hidden"
                  />
                </label>
              </div>

              {importStatus === 'success' && (
                <div className="p-2 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs text-center flex items-center justify-center gap-1">
                  <Check className="h-4 w-4" />
                  <span>Study sessions imported successfully!</span>
                </div>
              )}
              {importStatus === 'error' && (
                <div className="p-2 rounded-lg bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs text-center">
                  Invalid backup file format. Please try again.
                </div>
              )}
            </div>

            <div className="text-center pt-2">
              <button
                onClick={() => setShowStatsModal(false)}
                className="w-full py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-sm font-semibold transition-colors"
              >
                Close Dashboard
              </button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
};
