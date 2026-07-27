import React, { useState, useEffect } from 'react';
import { 
  BookOpen, 
  Lightbulb, 
  BookMarked, 
  Calculator, 
  Calendar, 
  Sparkles, 
  Volume2, 
  VolumeX, 
  Copy, 
  Check, 
  Printer, 
  Search,
  MessageSquare,
  Layers,
  ChevronLeft,
  ChevronRight,
  Maximize2,
  ListFilter,
  CheckCircle2,
  FileText
} from 'lucide-react';
import { StructuredNotes } from '../types';
import { ConceptDiagramView } from './ConceptDiagram';
import { ViewNavHeader } from './ViewNavHeader';

interface StudyNotesViewProps {
  notes: StructuredNotes;
  imagePreviewUrl?: string;
  onOpenTutor: () => void;
  onOpenPractice: () => void;
  onPageChange?: (pageInfo: { currentPage: number; totalPages: number; pageTitle: string; onNextPage: () => void; onPrevPage: () => void; }) => void;
  onNavigate?: (view: 'upload' | 'notes' | 'tutor' | 'practice' | 'history', subTab?: 'flashcards' | 'quiz' | 'recall') => void;
}

export const StudyNotesView: React.FC<StudyNotesViewProps> = ({
  notes,
  imagePreviewUrl,
  onOpenTutor,
  onOpenPractice,
  onPageChange,
  onNavigate,
}) => {
  const [viewMode, setViewMode] = useState<'paginated' | 'continuous'>('paginated');
  const [currentPage, setCurrentPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState('');
  const [isCopied, setIsCopied] = useState(false);
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);

  // Compute available pages dynamically based on available content
  const pages: { id: string; title: string; subtitle: string; icon: any }[] = [
    { id: 'overview_key', title: 'Overview & Essential Concepts', subtitle: 'Executive overview & key takeaway points', icon: Lightbulb },
    { id: 'definitions', title: 'Definitions & Glossary', subtitle: 'Core terminology & real-world examples', icon: BookMarked },
  ];

  if (notes.formulas && notes.formulas.length > 0) {
    pages.push({ id: 'formulas', title: 'Formulas & Equations', subtitle: 'Mathematical models & variables', icon: Calculator });
  }

  if (notes.entities && notes.entities.length > 0) {
    pages.push({ id: 'entities', title: 'Entities & Timeline', subtitle: 'Important dates, people, & organizations', icon: Calendar });
  }

  if (notes.conceptDiagrams && notes.conceptDiagrams.length > 0) {
    pages.push({ id: 'diagrams', title: 'Visual Mindmap', subtitle: 'Interactive concept relationship diagram', icon: Sparkles });
  }

  pages.push({ id: 'summary', title: 'Exam Takeaways & Summary', subtitle: 'Last-minute rapid review summary', icon: FileText });

  const totalPages = pages.length;
  const activePageObj = pages[Math.min(currentPage - 1, totalPages - 1)];

  // Filter definitions
  const filteredDefinitions = (notes.definitions || []).filter(def => 
    def.term.toLowerCase().includes(searchTerm.toLowerCase()) ||
    def.definition.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleNextPage = () => {
    if (currentPage < totalPages) {
      setCurrentPage(prev => prev + 1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handlePrevPage = () => {
    if (currentPage > 1) {
      setCurrentPage(prev => prev - 1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  // Notify parent component about current page info for floating bottom bar
  useEffect(() => {
    if (onPageChange && viewMode === 'paginated') {
      onPageChange({
        currentPage,
        totalPages,
        pageTitle: activePageObj.title,
        onNextPage: handleNextPage,
        onPrevPage: handlePrevPage,
      });
    }
  }, [currentPage, totalPages, activePageObj, viewMode]);

  // Copy full notes
  const handleCopyNotes = () => {
    const text = `
KEYFLOW AI STUDY GUIDE: ${notes.title}
Subject: ${notes.subject}

OVERVIEW
${notes.overview}

KEY POINTS
${notes.keyPoints.map(kp => `• ${kp}`).join('\n')}

DEFINITIONS
${notes.definitions.map(d => `• ${d.term}: ${d.definition}${d.example ? ` (Example: ${d.example})` : ''}`).join('\n')}

SUMMARY
${notes.summaryParagraph}
    `.trim();

    navigator.clipboard.writeText(text);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2500);
  };

  // Text-to-Speech playback
  const handlePlayAudio = () => {
    if (isPlayingAudio) {
      window.speechSynthesis.cancel();
      setIsPlayingAudio(false);
      return;
    }

    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const textToSpeak = `${notes.title}. ${notes.overview}. Key points: ${notes.keyPoints.join('. ')}. Summary: ${notes.summaryParagraph}`;
      const utterance = new SpeechSynthesisUtterance(textToSpeak);
      utterance.rate = 0.95;
      utterance.onend = () => setIsPlayingAudio(false);
      utterance.onerror = () => setIsPlayingAudio(false);
      window.speechSynthesis.speak(utterance);
      setIsPlayingAudio(true);
    }
  };

  return (
    <div className="max-w-5xl mx-auto py-4 px-4 space-y-6 animate-fade-in pb-28 print:pb-0">
      
      {onNavigate && (
        <ViewNavHeader
          activeView="notes"
          onNavigate={onNavigate}
          sessionTitle={notes.title}
        />
      )}

      {/* Top Banner & Control Card */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-2xl relative overflow-hidden space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold px-3 py-1 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                {notes.subject}
              </span>
              <span className="text-xs text-slate-400">KeyFlow AI Structured Guide</span>
            </div>
            <h1 className="font-display font-extrabold text-2xl sm:text-3xl text-white tracking-tight">
              {notes.title}
            </h1>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center gap-2 shrink-0 print:hidden">
            <button
              onClick={handlePlayAudio}
              className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold transition-all ${
                isPlayingAudio
                  ? 'bg-amber-500 text-slate-950 font-bold animate-pulse'
                  : 'bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700'
              }`}
            >
              {isPlayingAudio ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4 text-cyan-400" />}
              <span>{isPlayingAudio ? 'Stop Audio' : 'Listen'}</span>
            </button>

            <button
              onClick={handleCopyNotes}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-semibold transition-colors"
            >
              {isCopied ? <Check className="h-4 w-4 text-emerald-400" /> : <Copy className="h-4 w-4 text-slate-400" />}
              <span>{isCopied ? 'Copied' : 'Copy'}</span>
            </button>

            <button
              onClick={() => window.print()}
              className="p-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-colors"
              title="Print study guide"
            >
              <Printer className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* View Switcher: Paginated Notebook vs Continuous Scroll */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 p-3 rounded-2xl bg-slate-950/90 border border-slate-800">
          <div className="flex items-center gap-2">
            <button
              onClick={() => setViewMode('paginated')}
              className={`flex-1 sm:flex-none flex items-center justify-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${
                viewMode === 'paginated'
                  ? 'bg-indigo-600 text-white shadow-md'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800'
              }`}
            >
              <BookOpen className="h-3.5 w-3.5" />
              <span>📖 Paginated Notebook Mode</span>
            </button>

            <button
              onClick={() => setViewMode('continuous')}
              className={`flex-1 sm:flex-none flex items-center justify-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${
                viewMode === 'continuous'
                  ? 'bg-indigo-600 text-white shadow-md'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800'
              }`}
            >
              <ListFilter className="h-3.5 w-3.5" />
              <span>📜 Continuous Scroll Mode</span>
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={onOpenTutor}
              className="px-3 py-1.5 rounded-xl bg-indigo-500/10 hover:bg-indigo-500/20 border border-indigo-500/30 text-cyan-300 text-xs font-semibold flex items-center gap-1.5"
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>Ask Tutor</span>
            </button>

            <button
              onClick={onOpenPractice}
              className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-indigo-300 text-xs font-semibold flex items-center gap-1.5"
            >
              <Layers className="h-3.5 w-3.5" />
              <span>Flashcards</span>
            </button>
          </div>
        </div>

      </div>

      {/* PAGINATED NOTEBOOK MODE */}
      {viewMode === 'paginated' && (
        <div className="space-y-6">
          
          {/* Page Tabs Bar */}
          <div className="flex items-center gap-2 overflow-x-auto pb-2 border-b border-slate-800 print:hidden">
            {pages.map((p, idx) => {
              const IconComp = p.icon;
              const isCurrent = currentPage === idx + 1;
              return (
                <button
                  key={p.id}
                  onClick={() => setCurrentPage(idx + 1)}
                  className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
                    isCurrent
                      ? 'bg-gradient-to-r from-indigo-600 to-indigo-700 text-white shadow-md shadow-indigo-600/30'
                      : 'bg-slate-900 border border-slate-800 text-slate-400 hover:text-white hover:border-slate-700'
                  }`}
                >
                  <IconComp className={`h-3.5 w-3.5 ${isCurrent ? 'text-cyan-300' : 'text-slate-500'}`} />
                  <span>Page {idx + 1}: {p.title}</span>
                </button>
              );
            })}
          </div>

          {/* Page Header Bar */}
          <div className="flex items-center justify-between bg-slate-900/80 border border-slate-800 rounded-2xl p-4">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-xl bg-indigo-600/20 border border-indigo-500/30 flex items-center justify-center text-indigo-300 font-bold text-base">
                {currentPage}
              </div>
              <div>
                <h2 className="font-display font-bold text-base text-white">{activePageObj.title}</h2>
                <p className="text-xs text-slate-400">{activePageObj.subtitle}</p>
              </div>
            </div>

            <div className="flex items-center gap-2 text-xs font-semibold text-slate-400">
              <span>{currentPage} of {totalPages} Pages</span>
            </div>
          </div>

          {/* PAGE CONTENT SWITCHER */}
          
          {/* Page 1: Overview & Key Points */}
          {activePageObj.id === 'overview_key' && (
            <div className="space-y-6 animate-fade-in">
              {/* Overview Card */}
              <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-2">
                <div className="flex items-center gap-2 text-xs font-bold text-indigo-400 uppercase tracking-wider">
                  <BookOpen className="h-4 w-4" />
                  <span>Executive Overview</span>
                </div>
                <p className="text-sm text-slate-200 leading-relaxed font-medium">
                  {notes.overview}
                </p>
              </div>

              {/* Key Points */}
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
                <div className="flex items-center gap-2 text-indigo-400 font-display font-bold text-base">
                  <Lightbulb className="h-5 w-5 text-amber-400" />
                  <h2>Essential Key Concepts</h2>
                </div>
                <div className="grid grid-cols-1 gap-3">
                  {notes.keyPoints.map((point, index) => (
                    <div 
                      key={index} 
                      className="p-4 rounded-xl bg-slate-950/80 border border-slate-800/80 hover:border-slate-700 flex items-start gap-3 transition-colors"
                    >
                      <span className="flex items-center justify-center h-6 w-6 rounded-lg bg-indigo-600/30 text-indigo-300 font-bold text-xs shrink-0 mt-0.5">
                        {index + 1}
                      </span>
                      <p className="text-sm text-slate-200 leading-relaxed font-medium">
                        {point}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Page 2: Definitions & Terminology */}
          {activePageObj.id === 'definitions' && (
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4 animate-fade-in">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-2 text-indigo-400 font-display font-bold text-base">
                  <BookMarked className="h-5 w-5 text-cyan-400" />
                  <h2>Definitions & Key Terminology ({notes.definitions?.length || 0})</h2>
                </div>

                <div className="relative w-full sm:w-64">
                  <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-500" />
                  <input
                    type="text"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="Search terms..."
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-9 pr-3 py-1.5 text-xs text-slate-200 placeholder-slate-600 focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {filteredDefinitions.map((def) => (
                  <div
                    key={def.id || def.term}
                    className="p-4 rounded-xl bg-slate-950/80 border border-slate-800/80 hover:border-indigo-500/40 space-y-2 transition-all"
                  >
                    <span className="font-display font-bold text-sm text-indigo-300 block">
                      {def.term}
                    </span>
                    <p className="text-xs text-slate-200 leading-relaxed">
                      {def.definition}
                    </p>
                    {def.example && (
                      <p className="text-[11px] text-slate-400 italic bg-slate-900/80 p-2 rounded-lg border border-slate-800/50">
                        <strong className="text-indigo-400 not-italic">Example: </strong>{def.example}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Page 3: Formulas */}
          {activePageObj.id === 'formulas' && (
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4 animate-fade-in">
              <div className="flex items-center gap-2 text-indigo-400 font-display font-bold text-base">
                <Calculator className="h-5 w-5 text-emerald-400" />
                <h2>Mathematical Models & Equations</h2>
              </div>
              <div className="grid grid-cols-1 gap-4">
                {(notes.formulas || []).map((form) => (
                  <div
                    key={form.id || form.name}
                    className="p-5 rounded-2xl bg-slate-950/90 border border-emerald-500/30 space-y-3"
                  >
                    <div className="flex items-center justify-between">
                      <h3 className="font-bold text-sm text-slate-100">{form.name}</h3>
                      <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300">
                        Equation
                      </span>
                    </div>

                    <div className="p-4 rounded-xl bg-slate-900 font-mono text-base sm:text-lg font-bold text-center text-cyan-300 tracking-wide border border-slate-800 shadow-inner">
                      {form.equation}
                    </div>

                    {form.variables && form.variables.length > 0 && (
                      <div className="space-y-1">
                        <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Variables:</p>
                        <div className="flex flex-wrap gap-1.5">
                          {form.variables.map((v, idx) => (
                            <span key={idx} className="text-xs px-2.5 py-1 rounded-lg bg-slate-900 text-slate-300 border border-slate-800">
                              {v}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    <p className="text-xs text-slate-300 leading-relaxed pt-1">
                      {form.explanation}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Page 4: Entities & Timeline */}
          {activePageObj.id === 'entities' && (
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4 animate-fade-in">
              <div className="flex items-center gap-2 text-indigo-400 font-display font-bold text-base">
                <Calendar className="h-5 w-5 text-purple-400" />
                <h2>Key Entities, Dates & People</h2>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {(notes.entities || []).map((entity) => (
                  <div
                    key={entity.id || entity.name}
                    className="p-4 rounded-xl bg-slate-950/80 border border-slate-800/80 space-y-1.5"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-xs text-indigo-300">{entity.name}</span>
                      <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded bg-purple-500/20 text-purple-300">
                        {entity.type}
                      </span>
                    </div>
                    <p className="text-xs text-slate-300 leading-relaxed">
                      {entity.details}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Page 5: Concept Diagrams */}
          {activePageObj.id === 'diagrams' && (
            <div className="space-y-4 animate-fade-in">
              {(notes.conceptDiagrams || []).map((diag) => (
                <ConceptDiagramView key={diag.id || diag.title} diagram={diag} />
              ))}
            </div>
          )}

          {/* Page 6: Exam Summary */}
          {activePageObj.id === 'summary' && (
            <div className="bg-gradient-to-r from-indigo-950/90 to-slate-900 border border-indigo-500/30 rounded-2xl p-6 space-y-4 animate-fade-in">
              <div className="flex items-center gap-2 text-xs font-bold text-indigo-300 uppercase tracking-wider">
                <FileText className="h-4 w-4 text-cyan-400" />
                <span>Last-Minute Exam Review Takeaways</span>
              </div>
              <p className="text-sm text-slate-100 leading-relaxed font-medium">
                {notes.summaryParagraph}
              </p>

              <div className="pt-4 border-t border-slate-800 flex flex-wrap items-center justify-between gap-3">
                <button
                  onClick={onOpenPractice}
                  className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs flex items-center gap-2 shadow-lg shadow-indigo-600/20"
                >
                  <Layers className="h-4 w-4" />
                  <span>Test Memory in Practice Quiz</span>
                </button>

                <button
                  onClick={onOpenTutor}
                  className="px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-cyan-300 font-bold text-xs flex items-center gap-2"
                >
                  <Sparkles className="h-4 w-4" />
                  <span>Ask AI Tutor Any Questions</span>
                </button>
              </div>
            </div>
          )}

          {/* Bottom Pagination Controls Card */}
          <div className="flex items-center justify-between bg-slate-900 border border-slate-800 rounded-2xl p-4 shadow-lg">
            <button
              onClick={handlePrevPage}
              disabled={currentPage === 1}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                currentPage === 1
                  ? 'bg-slate-950 text-slate-600 cursor-not-allowed border border-slate-800'
                  : 'bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700'
              }`}
            >
              <ChevronLeft className="h-4 w-4" />
              <span>Previous Page</span>
            </button>

            <span className="text-xs font-semibold text-slate-400">
              Page {currentPage} of {totalPages}
            </span>

            <button
              onClick={handleNextPage}
              disabled={currentPage === totalPages}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                currentPage === totalPages
                  ? 'bg-slate-950 text-slate-600 cursor-not-allowed border border-slate-800'
                  : 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-md'
              }`}
            >
              <span>Next Page</span>
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>

        </div>
      )}

      {/* CONTINUOUS SCROLL MODE */}
      {viewMode === 'continuous' && (
        <div className="space-y-6">
          {/* Key Points */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
            <div className="flex items-center gap-2 text-indigo-400 font-display font-bold text-base">
              <Lightbulb className="h-5 w-5 text-amber-400" />
              <h2>Essential Key Concepts</h2>
            </div>
            <div className="grid grid-cols-1 gap-3">
              {notes.keyPoints.map((point, index) => (
                <div 
                  key={index} 
                  className="p-3.5 rounded-xl bg-slate-950/70 border border-slate-800/80 flex items-start gap-3"
                >
                  <span className="flex items-center justify-center h-5 w-5 rounded-full bg-indigo-500/20 text-indigo-300 font-bold text-xs shrink-0 mt-0.5">
                    {index + 1}
                  </span>
                  <p className="text-sm text-slate-200 leading-relaxed font-medium">
                    {point}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Definitions */}
          {notes.definitions && notes.definitions.length > 0 && (
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
              <div className="flex items-center gap-2 text-indigo-400 font-display font-bold text-base">
                <BookMarked className="h-5 w-5 text-cyan-400" />
                <h2>Definitions & Terminology</h2>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {notes.definitions.map((def) => (
                  <div
                    key={def.id || def.term}
                    className="p-4 rounded-xl bg-slate-950/80 border border-slate-800/80 space-y-1.5"
                  >
                    <span className="font-bold text-xs text-indigo-300 block">{def.term}</span>
                    <p className="text-xs text-slate-200 leading-relaxed">{def.definition}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Summary */}
          <div className="bg-gradient-to-r from-indigo-950/80 to-slate-900 border border-indigo-500/30 rounded-2xl p-6 space-y-2">
            <div className="flex items-center gap-2 text-xs font-bold text-indigo-300 uppercase tracking-wider">
              <Sparkles className="h-4 w-4 text-cyan-400" />
              <span>Summary</span>
            </div>
            <p className="text-sm text-slate-100 leading-relaxed font-medium">
              {notes.summaryParagraph}
            </p>
          </div>
        </div>
      )}

    </div>
  );
};
