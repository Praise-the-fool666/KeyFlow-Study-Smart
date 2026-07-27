import React from 'react';
import { 
  History, 
  BookOpen, 
  Sparkles, 
  Layers, 
  HelpCircle, 
  BrainCircuit, 
  PlusCircle 
} from 'lucide-react';

interface ViewNavHeaderProps {
  activeView: 'upload' | 'notes' | 'tutor' | 'practice' | 'history';
  practiceSubTab?: 'flashcards' | 'quiz' | 'recall';
  onNavigate: (view: 'upload' | 'notes' | 'tutor' | 'practice' | 'history', subTab?: 'flashcards' | 'quiz' | 'recall') => void;
  sessionTitle?: string;
}

export const ViewNavHeader: React.FC<ViewNavHeaderProps> = ({
  activeView,
  practiceSubTab = 'flashcards',
  onNavigate,
  sessionTitle,
}) => {
  return (
    <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-2.5 sm:p-3 shadow-xl mb-6 flex flex-col md:flex-row md:items-center justify-between gap-3">
      {/* Session Title indicator if available */}
      {sessionTitle ? (
        <div className="flex items-center gap-2 pl-2 border-l-2 border-indigo-500">
          <span className="text-xs text-slate-400 font-medium">Active Topic:</span>
          <span className="text-xs font-bold text-white truncate max-w-xs">{sessionTitle}</span>
        </div>
      ) : (
        <div className="flex items-center gap-2 pl-2">
          <BrainCircuit className="h-4 w-4 text-indigo-400" />
          <span className="text-xs font-bold text-slate-300">Workspace Navigation</span>
        </div>
      )}

      {/* Navigation Buttons Row */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0">
        
        {/* Library Button */}
        <button
          onClick={() => onNavigate('history')}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
            activeView === 'history'
              ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
              : 'bg-slate-950 border border-slate-800 text-slate-300 hover:text-white hover:border-slate-700'
          }`}
        >
          <History className="h-3.5 w-3.5 text-indigo-400" />
          <span>Library</span>
        </button>

        {/* Study Notes Button */}
        <button
          onClick={() => onNavigate('notes')}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
            activeView === 'notes'
              ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
              : 'bg-slate-950 border border-slate-800 text-slate-300 hover:text-white hover:border-slate-700'
          }`}
        >
          <BookOpen className="h-3.5 w-3.5 text-cyan-400" />
          <span>Study Notes</span>
        </button>

        {/* AI Tutor Button */}
        <button
          onClick={() => onNavigate('tutor')}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
            activeView === 'tutor'
              ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
              : 'bg-slate-950 border border-slate-800 text-slate-300 hover:text-white hover:border-slate-700'
          }`}
        >
          <Sparkles className="h-3.5 w-3.5 text-cyan-300" />
          <span>AI Tutor</span>
        </button>

        {/* Active Recall / Cards Button */}
        <button
          onClick={() => onNavigate('practice', 'flashcards')}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
            activeView === 'practice' && practiceSubTab === 'flashcards'
              ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
              : 'bg-slate-950 border border-slate-800 text-slate-300 hover:text-white hover:border-slate-700'
          }`}
        >
          <Layers className="h-3.5 w-3.5 text-amber-400" />
          <span>Flashcards</span>
        </button>

        {/* Practice Quiz Button */}
        <button
          onClick={() => onNavigate('practice', 'quiz')}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
            activeView === 'practice' && practiceSubTab === 'quiz'
              ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
              : 'bg-slate-950 border border-slate-800 text-slate-300 hover:text-white hover:border-slate-700'
          }`}
        >
          <HelpCircle className="h-3.5 w-3.5 text-emerald-400" />
          <span>Practice Quiz</span>
        </button>

        {/* Recall Drills Button */}
        <button
          onClick={() => onNavigate('practice', 'recall')}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
            activeView === 'practice' && practiceSubTab === 'recall'
              ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
              : 'bg-slate-950 border border-slate-800 text-slate-300 hover:text-white hover:border-slate-700'
          }`}
        >
          <BrainCircuit className="h-3.5 w-3.5 text-purple-400" />
          <span>Recall Drills</span>
        </button>

        {/* + New Material Button */}
        <button
          onClick={() => onNavigate('upload')}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
            activeView === 'upload'
              ? 'bg-cyan-500 text-slate-950 shadow-md'
              : 'bg-indigo-600/20 hover:bg-indigo-600/40 text-cyan-300 border border-indigo-500/30'
          }`}
        >
          <PlusCircle className="h-3.5 w-3.5" />
          <span>+ New Material</span>
        </button>

      </div>
    </div>
  );
};
