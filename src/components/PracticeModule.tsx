import React, { useState } from 'react';
import { 
  Layers, 
  HelpCircle, 
  BrainCircuit, 
  RotateCw, 
  Check, 
  X, 
  Sparkles, 
  Award, 
  ArrowRight, 
  ArrowLeft,
  ChevronRight,
  Flame,
  CheckCircle2,
  XCircle,
  Loader2,
  Plus
} from 'lucide-react';
import { StudySession, Flashcard, QuizQuestion, ActiveRecallDrill } from '../types';
import { incrementQuizCount } from '../lib/storage';
import { ViewNavHeader } from './ViewNavHeader';

interface PracticeModuleProps {
  session: StudySession;
  onUpdateSession: (updatedSession: StudySession) => void;
  initialTab?: 'flashcards' | 'quiz' | 'recall';
  onNavigate?: (view: 'upload' | 'notes' | 'tutor' | 'practice' | 'history', subTab?: 'flashcards' | 'quiz' | 'recall') => void;
}

export const PracticeModule: React.FC<PracticeModuleProps> = ({
  session,
  onUpdateSession,
  initialTab = 'flashcards',
  onNavigate,
}) => {
  const [activeTab, setActiveTab] = useState<'flashcards' | 'quiz' | 'recall'>(initialTab);

  React.useEffect(() => {
    if (initialTab) {
      setActiveTab(initialTab);
    }
  }, [initialTab]);

  // Flashcards state
  const [cardIndex, setCardIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [cardFilter, setCardFilter] = useState<'all' | 'review'>('all');

  // Quiz state
  const [quizAnswers, setQuizAnswers] = useState<{ [key: string]: string }>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const [isGeneratingMore, setIsGeneratingMore] = useState(false);

  // Active Recall state
  const [recallInput, setRecallInput] = useState<{ [key: string]: string }>({});
  const [recallChecked, setRecallChecked] = useState<{ [key: string]: boolean }>({});

  const flashcards = session.flashcards || [];
  const filteredFlashcards = cardFilter === 'review' 
    ? flashcards.filter(c => c.status === 'review' || c.status === 'learning' || c.status === 'new')
    : flashcards;

  const currentCard: Flashcard | undefined = filteredFlashcards[cardIndex];

  const handleGradeCard = (status: 'mastered' | 'review') => {
    if (!currentCard) return;

    const updatedCards = flashcards.map(c => {
      if (c.id === currentCard.id) {
        return { ...c, status, lastReviewed: new Date().toISOString() };
      }
      return c;
    });

    const masteredCount = updatedCards.filter(c => c.status === 'mastered').length;

    onUpdateSession({
      ...session,
      flashcards: updatedCards,
      progress: {
        ...session.progress,
        cardsMastered: masteredCount,
      },
    });

    setIsFlipped(false);
    if (cardIndex < filteredFlashcards.length - 1) {
      setCardIndex(cardIndex + 1);
    } else {
      setCardIndex(0);
    }
  };

  // Submit Quiz
  const handleQuizSubmit = () => {
    setQuizSubmitted(true);
    incrementQuizCount();

    // Compute score percentage
    let correct = 0;
    const questions = session.quizQuestions || [];
    questions.forEach(q => {
      const ans = quizAnswers[q.id];
      if (ans && ans.trim().toLowerCase() === q.correctAnswer.trim().toLowerCase()) {
        correct += 1;
      }
    });

    const scorePercent = questions.length > 0 ? Math.round((correct / questions.length) * 100) : 0;
    const bestScore = Math.max(session.progress.quizBestScore || 0, scorePercent);

    onUpdateSession({
      ...session,
      progress: {
        ...session.progress,
        quizBestScore: bestScore,
        quizAttempts: (session.progress.quizAttempts || 0) + 1,
      },
    });
  };

  // Generate More Practice Items via Gemini
  const handleGenerateMore = async () => {
    setIsGeneratingMore(true);
    try {
      const res = await fetch('/api/practice/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          studyNotesContext: session.notes,
          count: 4,
        }),
      });

      if (!res.ok) throw new Error('Failed to generate practice items');
      const data = await res.json();

      if (data.success) {
        onUpdateSession({
          ...session,
          flashcards: [...(session.flashcards || []), ...(data.flashcards || [])],
          quizQuestions: [...(session.quizQuestions || []), ...(data.quizQuestions || [])],
        });
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsGeneratingMore(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto py-4 px-4 space-y-6 animate-fade-in">
      
      {onNavigate && (
        <ViewNavHeader
          activeView="practice"
          practiceSubTab={activeTab}
          onNavigate={onNavigate}
          sessionTitle={session.notes?.title}
        />
      )}

      {/* Tab Selector Bar */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-2 flex items-center justify-between shadow-lg">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setActiveTab('flashcards')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all ${
              activeTab === 'flashcards'
                ? 'bg-indigo-600 text-white shadow-md'
                : 'text-slate-400 hover:text-white hover:bg-slate-800'
            }`}
          >
            <Layers className="h-4 w-4" />
            <span>3D Flashcards ({flashcards.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('quiz')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all ${
              activeTab === 'quiz'
                ? 'bg-indigo-600 text-white shadow-md'
                : 'text-slate-400 hover:text-white hover:bg-slate-800'
            }`}
          >
            <HelpCircle className="h-4 w-4" />
            <span>Practice Quiz ({session.quizQuestions?.length || 0})</span>
          </button>

          <button
            onClick={() => setActiveTab('recall')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all ${
              activeTab === 'recall'
                ? 'bg-indigo-600 text-white shadow-md'
                : 'text-slate-400 hover:text-white hover:bg-slate-800'
            }`}
          >
            <BrainCircuit className="h-4 w-4" />
            <span>Active Recall</span>
          </button>
        </div>

        <button
          onClick={handleGenerateMore}
          disabled={isGeneratingMore}
          className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-indigo-500/10 hover:bg-indigo-500/20 border border-indigo-500/30 text-indigo-300 text-xs font-semibold transition-colors"
        >
          {isGeneratingMore ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <Plus className="h-3.5 w-3.5 text-cyan-400" />
          )}
          <span>+ Generate More Questions</span>
        </button>
      </div>

      {/* MODE 1: 3D FLASHCARDS ENGINE */}
      {activeTab === 'flashcards' && (
        <div className="space-y-6">
          
          {/* Progress & Filters */}
          <div className="flex items-center justify-between bg-slate-900 border border-slate-800 rounded-2xl p-4">
            <div className="space-y-1">
              <p className="text-xs text-slate-400">Mastery Progress</p>
              <div className="flex items-center gap-3">
                <div className="w-44 h-2 bg-slate-800 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-indigo-500 to-emerald-400 transition-all duration-500"
                    style={{
                      width: `${flashcards.length > 0 ? (session.progress.cardsMastered / flashcards.length) * 100 : 0}%`,
                    }}
                  />
                </div>
                <span className="text-xs font-bold text-white">
                  {session.progress.cardsMastered} / {flashcards.length} Mastered
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => { setCardFilter('all'); setCardIndex(0); setIsFlipped(false); }}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${
                  cardFilter === 'all' ? 'bg-indigo-600 text-white' : 'bg-slate-800 text-slate-400'
                }`}
              >
                All Cards
              </button>
              <button
                onClick={() => { setCardFilter('review'); setCardIndex(0); setIsFlipped(false); }}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${
                  cardFilter === 'review' ? 'bg-indigo-600 text-white' : 'bg-slate-800 text-slate-400'
                }`}
              >
                Needs Review
              </button>
            </div>
          </div>

          {/* Flashcard Flipper Box */}
          {currentCard ? (
            <div className="space-y-5">
              
              {/* Card Container */}
              <div
                onClick={() => setIsFlipped(!isFlipped)}
                className="relative min-h-[260px] bg-gradient-to-br from-slate-900 to-slate-950 border border-slate-800 hover:border-indigo-500/50 rounded-3xl p-8 flex flex-col justify-between items-center text-center cursor-pointer shadow-2xl transition-all duration-300 group select-none"
              >
                <div className="w-full flex items-center justify-between text-xs text-slate-500">
                  <span className="font-semibold text-indigo-400 uppercase tracking-wider">
                    {currentCard.category || 'Concept Card'}
                  </span>
                  <span className="flex items-center gap-1">
                    <RotateCw className="h-3.5 w-3.5 group-hover:rotate-180 transition-transform duration-500" />
                    Tap to Flip
                  </span>
                </div>

                <div className="py-6 my-auto max-w-xl">
                  {!isFlipped ? (
                    <div className="space-y-2">
                      <p className="text-xs text-indigo-400 font-bold uppercase tracking-wider">Question / Concept</p>
                      <h3 className="font-display font-bold text-lg sm:text-2xl text-white leading-relaxed">
                        {currentCard.front}
                      </h3>
                    </div>
                  ) : (
                    <div className="space-y-2 animate-fade-in">
                      <p className="text-xs text-emerald-400 font-bold uppercase tracking-wider">Answer / Explanation</p>
                      <p className="text-sm sm:text-base text-slate-100 leading-relaxed font-medium">
                        {currentCard.back}
                      </p>
                    </div>
                  )}
                </div>

                <div className="w-full flex items-center justify-between text-xs text-slate-500 pt-2 border-t border-slate-800/60">
                  <span>Card {cardIndex + 1} of {filteredFlashcards.length}</span>
                  <span className={`capitalize font-semibold px-2 py-0.5 rounded text-[10px] ${
                    currentCard.status === 'mastered' ? 'bg-emerald-500/20 text-emerald-300' : 'bg-slate-800 text-slate-300'
                  }`}>
                    Status: {currentCard.status}
                  </span>
                </div>
              </div>

              {/* Assessment Buttons */}
              <div className="flex items-center justify-center gap-3">
                <button
                  onClick={() => handleGradeCard('review')}
                  className="flex-1 max-w-[200px] py-3 rounded-2xl bg-slate-800 hover:bg-rose-500/20 border border-slate-700 hover:border-rose-500/40 text-rose-300 font-bold text-xs flex items-center justify-center gap-2 transition-all"
                >
                  <X className="h-4 w-4" />
                  <span>Needs Review</span>
                </button>

                <button
                  onClick={() => handleGradeCard('mastered')}
                  className="flex-1 max-w-[200px] py-3 rounded-2xl bg-gradient-to-r from-emerald-600 to-emerald-500 hover:from-emerald-500 hover:to-emerald-400 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-lg shadow-emerald-600/20 transition-all"
                >
                  <Check className="h-4 w-4" />
                  <span>Got It! (Mastered)</span>
                </button>
              </div>

              {/* Prev / Next controls */}
              <div className="flex items-center justify-between text-xs text-slate-400 px-2 pt-2">
                <button
                  onClick={() => {
                    setIsFlipped(false);
                    setCardIndex(prev => (prev > 0 ? prev - 1 : filteredFlashcards.length - 1));
                  }}
                  className="flex items-center gap-1 hover:text-white"
                >
                  <ArrowLeft className="h-4 w-4" /> Previous
                </button>

                <button
                  onClick={() => {
                    setIsFlipped(false);
                    setCardIndex(prev => (prev < filteredFlashcards.length - 1 ? prev + 1 : 0));
                  }}
                  className="flex items-center gap-1 hover:text-white"
                >
                  Next <ArrowRight className="h-4 w-4" />
                </button>
              </div>

            </div>
          ) : (
            <div className="bg-slate-900 border border-slate-800 rounded-3xl p-8 text-center space-y-3">
              <Award className="h-10 w-10 text-emerald-400 mx-auto" />
              <h3 className="font-display font-bold text-lg text-white">All Cards Completed!</h3>
              <p className="text-xs text-slate-400 max-w-md mx-auto">
                You've reviewed all flashcards in this set. Switch filter to "All Cards" to practice again.
              </p>
              <button
                onClick={() => { setCardFilter('all'); setCardIndex(0); }}
                className="px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-bold"
              >
                Restart All Cards
              </button>
            </div>
          )}

        </div>
      )}

      {/* MODE 2: INTERACTIVE QUIZ ENGINE */}
      {activeTab === 'quiz' && (
        <div className="space-y-6">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 space-y-6">
            <div className="flex items-center justify-between border-b border-slate-800 pb-4">
              <div>
                <h2 className="font-display font-bold text-lg text-white">Active Practice Quiz</h2>
                <p className="text-xs text-slate-400">Test your knowledge and get immediate conceptual feedback</p>
              </div>

              {session.progress.quizAttempts > 0 && (
                <div className="text-right">
                  <span className="text-[10px] text-slate-400 uppercase font-bold">Best Score</span>
                  <p className="text-lg font-extrabold text-cyan-300">{session.progress.quizBestScore}%</p>
                </div>
              )}
            </div>

            <div className="space-y-6">
              {(session.quizQuestions || []).map((q, qIdx) => {
                const selected = quizAnswers[q.id];
                const isCorrect = selected && selected.trim().toLowerCase() === q.correctAnswer.trim().toLowerCase();

                return (
                  <div key={q.id} className="p-5 rounded-2xl bg-slate-950/80 border border-slate-800 space-y-3">
                    <div className="flex items-start gap-3">
                      <span className="flex items-center justify-center h-6 w-6 rounded-lg bg-indigo-600/30 text-indigo-300 font-bold text-xs shrink-0 mt-0.5">
                        {qIdx + 1}
                      </span>
                      <div className="space-y-1 flex-1">
                        <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-slate-800 text-slate-400">
                          {q.type}
                        </span>
                        <h3 className="font-semibold text-sm sm:text-base text-slate-100">
                          {q.question}
                        </h3>
                      </div>
                    </div>

                    {/* Options Grid */}
                    {q.options && q.options.length > 0 ? (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pl-9">
                        {q.options.map((opt, optIdx) => {
                          const isOptionSelected = selected === opt;
                          let btnStyle = 'bg-slate-900 border-slate-800 text-slate-300 hover:bg-slate-800';

                          if (quizSubmitted) {
                            if (opt.trim().toLowerCase() === q.correctAnswer.trim().toLowerCase()) {
                              btnStyle = 'bg-emerald-500/20 border-emerald-500/60 text-emerald-200 font-bold';
                            } else if (isOptionSelected) {
                              btnStyle = 'bg-rose-500/20 border-rose-500/60 text-rose-200';
                            }
                          } else if (isOptionSelected) {
                            btnStyle = 'bg-indigo-600 border-indigo-500 text-white font-bold';
                          }

                          return (
                            <button
                              key={optIdx}
                              disabled={quizSubmitted}
                              onClick={() => setQuizAnswers({ ...quizAnswers, [q.id]: opt })}
                              className={`p-3 rounded-xl border text-xs text-left transition-all flex items-center justify-between ${btnStyle}`}
                            >
                              <span>{opt}</span>
                              {quizSubmitted && opt.trim().toLowerCase() === q.correctAnswer.trim().toLowerCase() && (
                                <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
                              )}
                            </button>
                          );
                        })}
                      </div>
                    ) : (
                      /* Text Fill in blank / Short answer input */
                      <div className="pl-9 space-y-2">
                        <input
                          type="text"
                          disabled={quizSubmitted}
                          value={selected || ''}
                          onChange={(e) => setQuizAnswers({ ...quizAnswers, [q.id]: e.target.value })}
                          placeholder="Type your answer..."
                          className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-slate-100 focus:outline-none focus:border-indigo-500"
                        />
                      </div>
                    )}

                    {/* Explanation after submission */}
                    {quizSubmitted && (
                      <div className={`mt-3 p-3 rounded-xl text-xs space-y-1 pl-9 border ${
                        isCorrect ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-300' : 'bg-slate-900 border-slate-800 text-slate-300'
                      }`}>
                        <div className="flex items-center gap-1.5 font-bold">
                          {isCorrect ? (
                            <span className="text-emerald-400">✓ Correct!</span>
                          ) : (
                            <span className="text-rose-400">✗ Correct Answer: {q.correctAnswer}</span>
                          )}
                        </div>
                        <p className="text-slate-300">{q.explanation}</p>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Submit / Retake Actions */}
            <div className="flex items-center justify-end gap-3 border-t border-slate-800 pt-4">
              {quizSubmitted ? (
                <button
                  onClick={() => {
                    setQuizAnswers({});
                    setQuizSubmitted(false);
                  }}
                  className="px-6 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs transition-colors"
                >
                  Retake Quiz
                </button>
              ) : (
                <button
                  onClick={handleQuizSubmit}
                  disabled={Object.keys(quizAnswers).length === 0}
                  className={`px-6 py-3 rounded-xl font-bold text-xs transition-colors ${
                    Object.keys(quizAnswers).length === 0
                      ? 'bg-slate-800 text-slate-500 cursor-not-allowed'
                      : 'bg-gradient-to-r from-indigo-500 to-cyan-500 text-white shadow-lg shadow-indigo-600/20'
                  }`}
                >
                  Check Score & Explanations
                </button>
              )}
            </div>

          </div>
        </div>
      )}

      {/* MODE 3: ACTIVE RECALL MEMORY EXERCISE */}
      {activeTab === 'recall' && (
        <div className="space-y-6">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 space-y-6">
            <div>
              <h2 className="font-display font-bold text-lg text-white">Active Recall Memory Drills</h2>
              <p className="text-xs text-slate-400">Type what you remember without looking at your notes to construct long-term memory pathways</p>
            </div>

            <div className="space-y-6">
              {(session.recallDrills || []).map((drill, dIdx) => {
                const userTyped = recallInput[drill.id] || '';
                const isEvaluated = recallChecked[drill.id];

                return (
                  <div key={drill.id} className="p-5 rounded-2xl bg-slate-950/80 border border-slate-800 space-y-4">
                    <div className="space-y-1">
                      <span className="text-[10px] font-bold uppercase px-2.5 py-0.5 rounded bg-indigo-500/20 text-indigo-300">
                        Recall Prompt #{dIdx + 1}
                      </span>
                      <h3 className="font-bold text-sm sm:text-base text-slate-100">
                        {drill.prompt}
                      </h3>
                    </div>

                    <textarea
                      value={userTyped}
                      onChange={(e) => setRecallInput({ ...recallInput, [drill.id]: e.target.value })}
                      placeholder="Type everything you can recall regarding this prompt..."
                      className="w-full h-28 bg-slate-900 border border-slate-800 rounded-xl p-3.5 text-xs text-slate-200 placeholder-slate-600 focus:outline-none focus:border-indigo-500 resize-none"
                    />

                    <div className="flex justify-between items-center">
                      <button
                        onClick={() => setRecallChecked({ ...recallChecked, [drill.id]: !isEvaluated })}
                        disabled={!userTyped.trim()}
                        className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                          !userTyped.trim()
                            ? 'bg-slate-800 text-slate-600 cursor-not-allowed'
                            : 'bg-indigo-600 hover:bg-indigo-500 text-white'
                        }`}
                      >
                        {isEvaluated ? 'Hide Model Comparison' : 'Check Recall Against Key Concepts'}
                      </button>
                    </div>

                    {isEvaluated && (
                      <div className="p-4 rounded-xl bg-slate-900 border border-indigo-500/30 space-y-3 animate-fade-in">
                        <div>
                          <p className="text-xs font-bold text-indigo-400 uppercase tracking-wider">Expected Key Concepts:</p>
                          <div className="flex flex-wrap gap-1.5 pt-1">
                            {drill.keyConceptsExpected.map((kc, idx) => (
                              <span key={idx} className="text-xs px-2.5 py-1 rounded-lg bg-indigo-500/20 text-indigo-200 font-semibold border border-indigo-500/30">
                                ✓ {kc}
                              </span>
                            ))}
                          </div>
                        </div>

                        <div>
                          <p className="text-xs font-bold text-emerald-400 uppercase tracking-wider">Sample Complete Answer:</p>
                          <p className="text-xs text-slate-300 leading-relaxed pt-1">
                            {drill.sampleAnswer}
                          </p>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

          </div>
        </div>
      )}

    </div>
  );
};
