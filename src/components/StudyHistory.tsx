import React, { useState } from 'react';
import { 
  History, 
  Search, 
  BookOpen, 
  Trash2, 
  ArrowRight, 
  Layers, 
  Calendar, 
  PlusCircle, 
  BrainCircuit,
  Download,
  Clock
} from 'lucide-react';
import { StudySession, SubjectCategory } from '../types';
import { ViewNavHeader } from './ViewNavHeader';

interface StudyHistoryProps {
  sessions: StudySession[];
  onSelectSession: (session: StudySession) => void;
  onDeleteSession: (id: string) => void;
  onNewSession: () => void;
  onNavigate?: (view: 'upload' | 'notes' | 'tutor' | 'practice' | 'history', subTab?: 'flashcards' | 'quiz' | 'recall') => void;
}

const CATEGORY_LIST: (SubjectCategory | 'All')[] = [
  'All',
  'Biology & Medicine',
  'Physics & Chemistry',
  'Mathematics & Logic',
  'History & Social Studies',
  'Literature & Language',
  'Computer Science & Tech',
  'Business & Economics',
  'General',
];

export const StudyHistory: React.FC<StudyHistoryProps> = ({
  sessions,
  onSelectSession,
  onDeleteSession,
  onNewSession,
  onNavigate,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<SubjectCategory | 'All'>('All');

  const filteredSessions = sessions.filter(session => {
    const matchesSearch = session.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      session.subject.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (session.notes?.overview || '').toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesCategory = selectedCategory === 'All' || session.subject === selectedCategory;

    return matchesSearch && matchesCategory;
  });

  return (
    <div className="max-w-6xl mx-auto py-4 px-4 space-y-6 animate-fade-in">
      
      {onNavigate && (
        <ViewNavHeader
          activeView="history"
          onNavigate={onNavigate}
        />
      )}

      {/* Top Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <History className="h-5 w-5 text-indigo-400" />
            <h1 className="font-display font-extrabold text-2xl text-white">Your Study Library</h1>
          </div>
          <p className="text-xs text-slate-400">Revisit past uploaded study materials, flashcards, and tutor chats anytime</p>
        </div>

        <button
          onClick={onNewSession}
          className="flex items-center justify-center gap-2 px-5 py-3 rounded-2xl bg-gradient-to-r from-indigo-500 to-cyan-500 hover:from-indigo-600 hover:to-cyan-600 text-white font-bold text-xs shadow-lg shadow-indigo-600/20 transition-all hover:scale-105"
        >
          <PlusCircle className="h-4 w-4" />
          <span>Upload New Study Material</span>
        </button>
      </div>

      {/* Search & Subject Category Filter */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
        {/* Search */}
        <div className="relative w-full sm:w-80">
          <Search className="absolute left-3.5 top-3 h-4 w-4 text-slate-500" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search study guides, topics..."
            className="w-full bg-slate-900 border border-slate-800 rounded-2xl pl-10 pr-4 py-2.5 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-indigo-500"
          />
        </div>

        {/* Category Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto w-full sm:w-auto pb-1 sm:pb-0">
          {CATEGORY_LIST.map(cat => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors ${
                selectedCategory === cat
                  ? 'bg-indigo-600 text-white'
                  : 'bg-slate-900 border border-slate-800 text-slate-400 hover:text-white'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Grid of Sessions */}
      {filteredSessions.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredSessions.map((session) => {
            const totalCards = session.flashcards?.length || 0;
            const masteredCards = session.progress?.cardsMastered || 0;
            const percentMastered = totalCards > 0 ? Math.round((masteredCards / totalCards) * 100) : 0;

            return (
              <div
                key={session.id}
                className="bg-slate-900 border border-slate-800/80 hover:border-indigo-500/50 rounded-3xl p-5 flex flex-col justify-between space-y-4 shadow-xl hover:shadow-indigo-500/5 transition-all group relative"
              >
                <div className="space-y-3">
                  {/* Category & Date */}
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                      {session.subject}
                    </span>
                    <span className="text-[11px] text-slate-500 flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      {new Date(session.lastStudiedAt || session.createdAt).toLocaleDateString()}
                    </span>
                  </div>

                  {/* Title */}
                  <h3 className="font-display font-bold text-base text-white group-hover:text-indigo-300 transition-colors line-clamp-2">
                    {session.title}
                  </h3>

                  {/* Overview snippet */}
                  <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed">
                    {session.notes?.overview || 'Extracted structured notes and practice set.'}
                  </p>
                </div>

                {/* Progress & Card Counters */}
                <div className="space-y-3 pt-2 border-t border-slate-800/80">
                  <div className="flex items-center justify-between text-xs text-slate-400">
                    <span className="flex items-center gap-1">
                      <Layers className="h-3.5 w-3.5 text-indigo-400" />
                      {totalCards} Flashcards
                    </span>
                    <span className="font-semibold text-emerald-400">
                      {percentMastered}% Mastered
                    </span>
                  </div>

                  {/* Progress Bar */}
                  <div className="w-full h-1.5 bg-slate-950 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-indigo-500 to-emerald-400"
                      style={{ width: `${percentMastered}%` }}
                    />
                  </div>

                  {/* Card Footer Actions */}
                  <div className="flex items-center justify-between pt-1">
                    <button
                      onClick={() => onDeleteSession(session.id)}
                      className="p-2 rounded-xl bg-slate-950 hover:bg-rose-500/20 text-slate-500 hover:text-rose-400 transition-colors"
                      title="Delete session"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>

                    <button
                      onClick={() => onSelectSession(session)}
                      className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs shadow-md transition-all group-hover:scale-105"
                    >
                      <span>Study Now</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-12 text-center space-y-4">
          <BookOpen className="h-12 w-12 text-slate-600 mx-auto" />
          <h3 className="font-display font-bold text-lg text-white">No Study Materials Found</h3>
          <p className="text-xs text-slate-400 max-w-sm mx-auto">
            {searchTerm || selectedCategory !== 'All'
              ? 'No study sessions match your search filters.'
              : 'You haven\'t uploaded any study materials yet. Upload your first textbook page or worksheet to get started!'}
          </p>
          <button
            onClick={onNewSession}
            className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs shadow-lg"
          >
            + Create New Session
          </button>
        </div>
      )}

    </div>
  );
};
