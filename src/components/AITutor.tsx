import React, { useState, useRef, useEffect } from 'react';
import { 
  Send, 
  Sparkles, 
  Bot, 
  User, 
  Loader2, 
  Lightbulb, 
  Volume2, 
  HelpCircle, 
  RotateCcw,
  BookOpen,
  Crown,
  Zap,
  Lock
} from 'lucide-react';
import { StudySession, TutorMessage, UserStats } from '../types';
import { ViewNavHeader } from './ViewNavHeader';
import { FREE_CHAT_LIMIT, checkChatUsageAllowed, incrementChatUsage } from '../lib/storage';

interface AITutorProps {
  session: StudySession;
  onUpdateSession: (updatedSession: StudySession) => void;
  onNavigate?: (view: 'upload' | 'notes' | 'tutor' | 'practice' | 'history', subTab?: 'flashcards' | 'quiz' | 'recall') => void;
  userStats?: UserStats;
  onOpenPricing?: () => void;
  userId?: string;
}

const QUICK_PROMPTS = [
  "Explain this topic like I'm 10 years old",
  "Give me a real-world analogy to remember this",
  "What is the most common mistake students make here?",
  "Ask me a Socratic question to test my understanding"
];

export const AITutor: React.FC<AITutorProps> = ({ 
  session, 
  onUpdateSession, 
  onNavigate,
  userStats,
  onOpenPricing,
  userId
}) => {
  const [inputMessage, setInputMessage] = useState('');
  const [isSending, setIsSending] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const messages = session.tutorHistory || [];
  const isPro = Boolean(userStats?.isPro);
  const currentChatCount = userStats?.dailyChatCount || 0;
  const isLimitReached = !isPro && currentChatCount >= FREE_CHAT_LIMIT;

  // Auto-scroll to bottom of chat
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isSending]);

  const handleSendMessage = async (customText?: string) => {
    const textToSend = customText || inputMessage.trim();
    if (!textToSend || isSending) return;

    // Check usage limits for free tier
    const usageCheck = await incrementChatUsage(userId);
    if (!usageCheck.allowed) {
      if (onOpenPricing) onOpenPricing();
      return;
    }

    const userMsg: TutorMessage = {
      id: `msg-user-${Date.now()}`,
      sender: 'user',
      text: textToSend,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    const updatedHistory = [...messages, userMsg];

    // Optimistically update session history
    onUpdateSession({
      ...session,
      tutorHistory: updatedHistory,
    });

    if (!customText) setInputMessage('');
    setIsSending(true);

    try {
      const response = await fetch('/api/tutor/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userMessage: textToSend,
          studyNotesContext: session.notes,
          history: updatedHistory.slice(-10), // send last 10 messages for context
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to get response from AI tutor');
      }

      const result = await response.json();

      const tutorMsg: TutorMessage = {
        id: `msg-tutor-${Date.now()}`,
        sender: 'tutor',
        text: result.replyText,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        suggestedFollowups: result.suggestedFollowups,
      };

      onUpdateSession({
        ...session,
        tutorHistory: [...updatedHistory, tutorMsg],
      });
    } catch (err: any) {
      console.error('Tutor chat error:', err);
      const errorMsg: TutorMessage = {
        id: `msg-err-${Date.now()}`,
        sender: 'tutor',
        text: "I'm having trouble connecting right now. Please try asking your question again!",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      onUpdateSession({
        ...session,
        tutorHistory: [...updatedHistory, errorMsg],
      });
    } finally {
      setIsSending(false);
    }
  };

  const speakText = (text: string) => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 1.0;
      window.speechSynthesis.speak(utterance);
    }
  };

  return (
    <div className="max-w-4xl mx-auto py-4 px-4 space-y-4 animate-fade-in flex flex-col min-h-[calc(100vh-120px)]">
      
      {onNavigate && (
        <ViewNavHeader
          activeView="tutor"
          onNavigate={onNavigate}
          sessionTitle={session.notes?.title}
        />
      )}

      {/* Header Info */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex items-center justify-between shrink-0 shadow-lg">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-gradient-to-tr from-indigo-500 to-cyan-400 p-0.5 shadow-md">
            <div className="h-full w-full bg-slate-950 rounded-[10px] flex items-center justify-center">
              <Bot className="h-5 w-5 text-cyan-300" />
            </div>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="font-display font-bold text-sm text-white">KeyFlow AI Tutor</h2>
              <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
                Grounded in {session.notes?.title || 'Material'}
              </span>
            </div>
            <p className="text-xs text-slate-400">Ask any question or request simple step-by-step explanations</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* Plan Status Pill */}
          <button
            onClick={onOpenPricing}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              isPro 
                ? 'bg-amber-500/10 border border-amber-500/30 text-amber-300' 
                : 'bg-indigo-950/80 border border-indigo-500/30 text-indigo-300 hover:bg-indigo-900/80'
            }`}
          >
            {isPro ? (
              <>
                <Crown className="h-3.5 w-3.5 text-amber-400 fill-amber-400/30" />
                <span>Unlimited Pro</span>
              </>
            ) : (
              <>
                <Zap className="h-3.5 w-3.5 text-amber-400" />
                <span>{FREE_CHAT_LIMIT - currentChatCount}/{FREE_CHAT_LIMIT} Free Chats Left</span>
              </>
            )}
          </button>

          <button
            onClick={() => {
              onUpdateSession({
                ...session,
                tutorHistory: [
                  {
                    id: `tutor-reset-${Date.now()}`,
                    sender: 'tutor',
                    text: `Chat restarted! What would you like to explore regarding **${session.notes?.title}**?`,
                    timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                    suggestedFollowups: QUICK_PROMPTS.slice(0, 3)
                  }
                ]
              });
            }}
            className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition-colors"
            title="Reset conversation"
          >
            <RotateCcw className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Messages Scroll Area */}
      <div className="flex-1 bg-slate-950/80 border border-slate-800/80 rounded-3xl p-4 sm:p-6 overflow-y-auto space-y-4 shadow-inner">
        {messages.map((msg) => {
          const isUser = msg.sender === 'user';
          return (
            <div
              key={msg.id}
              className={`flex items-start gap-3 ${isUser ? 'justify-end' : 'justify-start'}`}
            >
              {!isUser && (
                <div className="h-8 w-8 rounded-xl bg-indigo-600/30 border border-indigo-500/40 flex items-center justify-center shrink-0 mt-1">
                  <Bot className="h-4 w-4 text-cyan-300" />
                </div>
              )}

              <div className={`space-y-2 max-w-[85%] ${isUser ? 'items-end' : 'items-start'}`}>
                <div
                  className={`p-4 rounded-2xl text-xs sm:text-sm leading-relaxed space-y-2 shadow-md ${
                    isUser
                      ? 'bg-gradient-to-r from-indigo-600 to-indigo-700 text-white rounded-tr-none'
                      : 'bg-slate-900 border border-slate-800 text-slate-200 rounded-tl-none'
                  }`}
                >
                  <p className="whitespace-pre-wrap">{msg.text}</p>

                  <div className="flex items-center justify-between pt-1 border-t border-white/10 text-[10px] opacity-70">
                    <span>{msg.timestamp}</span>
                    {!isUser && (
                      <button
                        onClick={() => speakText(msg.text)}
                        className="hover:opacity-100 transition-opacity p-0.5"
                        title="Read aloud"
                      >
                        <Volume2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                </div>

                {/* Suggested Followups Chips */}
                {!isUser && msg.suggestedFollowups && msg.suggestedFollowups.length > 0 && (
                  <div className="space-y-1.5 pt-1">
                    <p className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider pl-1">
                      Suggested Follow-ups:
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {msg.suggestedFollowups.map((f, idx) => (
                        <button
                          key={idx}
                          onClick={() => handleSendMessage(f)}
                          className="text-xs px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-indigo-950/80 border border-slate-800 hover:border-indigo-500/50 text-indigo-300 hover:text-indigo-200 transition-all text-left"
                        >
                          ✨ {f}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {isUser && (
                <div className="h-8 w-8 rounded-xl bg-slate-800 border border-slate-700 flex items-center justify-center shrink-0 mt-1">
                  <User className="h-4 w-4 text-slate-300" />
                </div>
              )}
            </div>
          );
        })}

        {isSending && (
          <div className="flex items-center gap-3">
            <div className="h-8 w-8 rounded-xl bg-indigo-600/30 border border-indigo-500/40 flex items-center justify-center">
              <Bot className="h-4 w-4 text-cyan-300 animate-pulse" />
            </div>
            <div className="p-3.5 rounded-2xl bg-slate-900 border border-slate-800 text-xs text-indigo-300 flex items-center gap-2">
              <Loader2 className="h-4 w-4 animate-spin text-cyan-400" />
              <span>KeyFlow AI is forming a clear step-by-step answer...</span>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Quick Starter Prompts */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 shrink-0">
        {QUICK_PROMPTS.map((qp, idx) => (
          <button
            key={idx}
            onClick={() => handleSendMessage(qp)}
            className="text-xs px-3 py-1.5 rounded-xl bg-slate-800/80 hover:bg-slate-700/80 border border-slate-700/80 text-slate-300 hover:text-white transition-colors whitespace-nowrap"
          >
            💡 {qp}
          </button>
        ))}
      </div>

      {/* Input Box or Limit Notice */}
      {isLimitReached ? (
        <div className="bg-gradient-to-r from-indigo-950 via-slate-900 to-slate-950 border-2 border-indigo-500/60 rounded-2xl p-4 flex flex-col sm:flex-row items-center justify-between gap-3 shadow-xl">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-amber-500/20 text-amber-400 border border-amber-500/30">
              <Lock className="h-5 w-5" />
            </div>
            <div className="space-y-0.5 text-center sm:text-left">
              <p className="text-sm font-bold text-white">Daily AI Tutor Limit Reached (5/5)</p>
              <p className="text-xs text-slate-400">Upgrade to Pro for $2/week to get unlimited questions & instant responses.</p>
            </div>
          </div>

          <button
            onClick={onOpenPricing}
            className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-amber-400 to-indigo-500 hover:from-amber-300 hover:to-indigo-400 text-slate-950 font-extrabold text-xs shadow-lg flex items-center gap-2 whitespace-nowrap cursor-pointer transition-all hover:scale-105"
          >
            <Crown className="h-4 w-4 fill-slate-950" />
            <span>Unlock Unlimited for $2/wk</span>
          </button>
        </div>
      ) : (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-2 sm:p-3 flex items-center gap-2 shrink-0 shadow-lg">
          <input
            type="text"
            value={inputMessage}
            onChange={(e) => setInputMessage(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
            placeholder="Ask AI Tutor any question about your study material..."
            className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-xs sm:text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500"
          />
          <button
            onClick={() => handleSendMessage()}
            disabled={!inputMessage.trim() || isSending}
            className={`px-4 py-2.5 rounded-xl font-bold text-xs flex items-center gap-1.5 transition-all ${
              !inputMessage.trim() || isSending
                ? 'bg-slate-800 text-slate-500 cursor-not-allowed'
                : 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-md shadow-indigo-600/20'
            }`}
          >
            <span>Send</span>
            <Send className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

    </div>
  );
};
