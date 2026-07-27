import React, { useState, useRef } from 'react';
import { 
  Upload, 
  Camera, 
  FileText, 
  Sparkles, 
  Image as ImageIcon, 
  X, 
  CheckCircle2, 
  Loader2, 
  BookOpen, 
  Layers,
  Crown,
  Zap,
  Lock
} from 'lucide-react';
import { SubjectCategory, StudySession, UserStats } from '../types';
import { FREE_IMAGE_LIMIT, incrementImageUsage } from '../lib/storage';

interface StudyMaterialUploadProps {
  onSessionCreated: (session: StudySession) => void;
  onSelectSample?: (session: StudySession) => void;
  userStats?: UserStats;
  onOpenPricing?: () => void;
  userId?: string;
}

const SUBJECT_OPTIONS: SubjectCategory[] = [
  'General',
  'Biology & Medicine',
  'Physics & Chemistry',
  'Mathematics & Logic',
  'History & Social Studies',
  'Literature & Language',
  'Computer Science & Tech',
  'Business & Economics',
];

export const StudyMaterialUpload: React.FC<StudyMaterialUploadProps> = ({
  onSessionCreated,
  onSelectSample,
  userStats,
  onOpenPricing,
  userId
}) => {
  const [activeTab, setActiveTab] = useState<'upload' | 'text' | 'camera'>('upload');
  const [subject, setSubject] = useState<SubjectCategory>('General');
  const [textContent, setTextContent] = useState('');
  const [selectedImage, setSelectedImage] = useState<{ base64: string; mimeType: string; previewUrl: string } | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [processingStep, setProcessingStep] = useState(0);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isCameraActive, setIsCameraActive] = useState(false);

  // Drag & Drop handlers
  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    if (file && file.type.startsWith('image/')) {
      processImageFile(file);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      processImageFile(file);
    }
  };

  const processImageFile = (file: File) => {
    const reader = new FileReader();
    reader.onload = (event) => {
      const base64 = event.target?.result as string;
      setSelectedImage({
        base64,
        mimeType: file.type || 'image/jpeg',
        previewUrl: URL.createObjectURL(file),
      });
      setErrorMessage(null);
    };
    reader.readAsDataURL(file);
  };

  // Camera capture
  const startCamera = async () => {
    try {
      setIsCameraActive(true);
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch (err) {
      console.error('Camera access error:', err);
      setErrorMessage('Could not access device camera. Please upload an image file instead.');
      setIsCameraActive(false);
    }
  };

  const captureCameraPhoto = () => {
    if (videoRef.current) {
      const video = videoRef.current;
      const canvas = document.createElement('canvas');
      canvas.width = video.videoWidth || 1280;
      canvas.height = video.videoHeight || 720;
      const ctx = canvas.getContext('2d');
      ctx?.drawImage(video, 0, 0, canvas.width, canvas.height);
      const dataUrl = canvas.toDataURL('image/jpeg');
      setSelectedImage({
        base64: dataUrl,
        mimeType: 'image/jpeg',
        previewUrl: dataUrl,
      });

      // Stop camera stream
      const stream = video.srcObject as MediaStream;
      stream?.getTracks().forEach(t => t.stop());
      setIsCameraActive(false);
      setActiveTab('upload');
    }
  };

  const stopCamera = () => {
    if (videoRef.current) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream?.getTracks().forEach(t => t.stop());
    }
    setIsCameraActive(false);
  };

  // Submit analysis request to Express backend
  const handleAnalyze = async () => {
    if (!selectedImage && !textContent.trim()) {
      setErrorMessage('Please upload an image, capture a photo, or paste study text first.');
      return;
    }

    if (selectedImage) {
      const usageCheck = await incrementImageUsage(userId);
      if (!usageCheck.allowed) {
        if (onOpenPricing) onOpenPricing();
        return;
      }
    }

    setIsProcessing(true);
    setErrorMessage(null);
    setProcessingStep(1);

    const stepInterval = setInterval(() => {
      setProcessingStep(prev => (prev < 3 ? prev + 1 : prev));
    }, 1800);

    try {
      const payload = {
        textContent: textContent.trim() || undefined,
        base64Image: selectedImage?.base64 || undefined,
        mimeType: selectedImage?.mimeType || undefined,
        subjectHint: subject !== 'General' ? subject : undefined,
      };

      const response = await fetch('/api/study/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      clearInterval(stepInterval);

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.details || errorData.error || 'Server error during analysis');
      }

      const result = await response.json();
      if (!result.success || !result.data) {
        throw new Error('Invalid analysis response structure');
      }

      const newSession: StudySession = {
        id: `session-${Date.now()}`,
        title: result.data.notes.title || 'Extracted Study Material',
        createdAt: new Date().toISOString(),
        lastStudiedAt: new Date().toISOString(),
        subject: result.data.notes.subject || subject,
        rawText: textContent.trim() || undefined,
        sourceType: selectedImage ? 'image' : 'text',
        imagePreviewUrl: selectedImage?.previewUrl,
        notes: result.data.notes,
        flashcards: result.data.flashcards || [],
        quizQuestions: result.data.quizQuestions || [],
        recallDrills: result.data.recallDrills || [],
        tutorHistory: [
          {
            id: `tutor-init-${Date.now()}`,
            sender: 'tutor',
            text: `Hi! I'm your KeyFlow AI Tutor. I've processed **${result.data.notes.title}**. Ask me any question or tap a suggestion below!`,
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            suggestedFollowups: [
              'Explain the core concept in simple terms',
              'Give me a real-world analogy for this topic',
              'Which formula or definition is most important for tests?'
            ]
          }
        ],
        progress: {
          cardsMastered: 0,
          totalCards: (result.data.flashcards || []).length,
          quizBestScore: 0,
          quizAttempts: 0,
        },
      };

      onSessionCreated(newSession);
    } catch (err: any) {
      console.error('Analysis error:', err);
      setErrorMessage(err.message || 'Failed to process study material. Please try again.');
    } finally {
      setIsProcessing(false);
      setProcessingStep(0);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 py-6 px-4 animate-fade-in">
      
      {/* Hero Welcome Banner */}
      <div className="text-center space-y-3">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-300 text-xs font-semibold">
          <Sparkles className="h-4 w-4 text-cyan-400" />
          <span>AI-Powered Study Accelerator</span>
        </div>
        <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
          Transform Raw Notes into <span className="bg-gradient-to-r from-indigo-400 via-cyan-300 to-emerald-400 bg-clip-text text-transparent">Mastered Knowledge</span>
        </h1>
        <p className="text-slate-400 text-sm sm:text-base max-w-2xl mx-auto leading-relaxed">
          Upload textbook photos, worksheets, handwritten notes, or paste paragraphs. KeyFlow AI generates structured study notes, flashcards, active recall drills, and an interactive AI tutor.
        </p>

        {/* Plan Status Indicator */}
        <div className="pt-2 flex justify-center">
          <button
            onClick={onOpenPricing}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-2xl border text-xs font-bold transition-all shadow-md cursor-pointer ${
              userStats?.isPro
                ? 'bg-gradient-to-r from-amber-500/20 to-indigo-500/20 border-amber-500/40 text-amber-300 hover:border-amber-400'
                : 'bg-slate-900 border-indigo-500/40 text-indigo-300 hover:border-indigo-400 hover:bg-slate-850'
            }`}
          >
            {userStats?.isPro ? (
              <>
                <Crown className="h-4 w-4 text-amber-400 fill-amber-400/30" />
                <span>Pro Member — Unlimited Image & Document Analysis</span>
              </>
            ) : (
              <>
                <Zap className="h-4 w-4 text-amber-400" />
                <span>
                  Free Tier: {Math.max(0, FREE_IMAGE_LIMIT - (userStats?.dailyImageCount || 0))}/{FREE_IMAGE_LIMIT} Image Breakdowns Left Today
                </span>
                <span className="ml-1.5 px-2 py-0.5 rounded-full bg-indigo-500 text-white text-[10px] uppercase font-extrabold tracking-wider">
                  Upgrade $2/wk
                </span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Main Input Box */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-2xl space-y-6 relative overflow-hidden">
        
        {/* Input Method Selector Tabs */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-4">
          <div className="flex items-center gap-2">
            <button
              onClick={() => { setActiveTab('upload'); stopCamera(); }}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
                activeTab === 'upload'
                  ? 'bg-indigo-600 text-white shadow-md'
                  : 'bg-slate-800 text-slate-400 hover:text-white'
              }`}
            >
              <Upload className="h-4 w-4" />
              <span>Upload Image/PDF</span>
            </button>

            <button
              onClick={() => { setActiveTab('text'); stopCamera(); }}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
                activeTab === 'text'
                  ? 'bg-indigo-600 text-white shadow-md'
                  : 'bg-slate-800 text-slate-400 hover:text-white'
              }`}
            >
              <FileText className="h-4 w-4" />
              <span>Paste / Type Notes</span>
            </button>

            <button
              onClick={() => { setActiveTab('camera'); startCamera(); }}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
                activeTab === 'camera'
                  ? 'bg-indigo-600 text-white shadow-md'
                  : 'bg-slate-800 text-slate-400 hover:text-white'
              }`}
            >
              <Camera className="h-4 w-4" />
              <span>Snap Camera</span>
            </button>
          </div>

          {/* Subject Category Dropdown */}
          <div className="hidden sm:flex items-center gap-2">
            <span className="text-xs text-slate-400">Subject:</span>
            <select
              value={subject}
              onChange={(e) => setSubject(e.target.value as SubjectCategory)}
              className="bg-slate-800 border border-slate-700 text-slate-200 text-xs rounded-xl px-3 py-1.5 focus:outline-none focus:border-indigo-500 font-medium cursor-pointer"
            >
              {SUBJECT_OPTIONS.map(opt => (
                <option key={opt} value={opt}>{opt}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Tab 1: Image File Drag & Drop Upload */}
        {activeTab === 'upload' && (
          <div className="space-y-4">
            {selectedImage ? (
              <div className="relative rounded-2xl overflow-hidden border border-slate-700 bg-slate-950 p-4 flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <img
                    src={selectedImage.previewUrl}
                    alt="Study material preview"
                    className="h-20 w-20 object-cover rounded-xl border border-slate-800"
                  />
                  <div>
                    <p className="text-sm font-semibold text-white">Study Material Image Loaded</p>
                    <p className="text-xs text-emerald-400 flex items-center gap-1 mt-1">
                      <CheckCircle2 className="h-3.5 w-3.5" /> Ready for AI extraction
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setSelectedImage(null)}
                  className="p-2 rounded-xl bg-slate-800 hover:bg-rose-500/20 text-slate-400 hover:text-rose-400 transition-colors"
                  title="Remove image"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            ) : (
              <div
                onDragOver={(e) => e.preventDefault()}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                className="border-2 border-dashed border-slate-700 hover:border-indigo-500/80 rounded-2xl p-8 text-center space-y-3 cursor-pointer bg-slate-950/50 hover:bg-slate-900/50 transition-all group"
              >
                <div className="h-14 w-14 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center mx-auto text-indigo-400 group-hover:scale-110 transition-transform">
                  <ImageIcon className="h-7 w-7" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-slate-200">
                    Drop textbook pages, handwritten notes, or worksheets here
                  </p>
                  <p className="text-xs text-slate-500 mt-1">Supports PNG, JPG, JPEG, WEBP</p>
                </div>
                <button
                  type="button"
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-800 group-hover:bg-indigo-600 text-xs font-semibold text-slate-200 group-hover:text-white transition-colors"
                >
                  <Upload className="h-3.5 w-3.5" />
                  <span>Select File</span>
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="hidden"
                />
              </div>
            )}
          </div>
        )}

        {/* Tab 2: Text Direct Input */}
        {activeTab === 'text' && (
          <div className="space-y-3">
            <textarea
              value={textContent}
              onChange={(e) => setTextContent(e.target.value)}
              placeholder="Paste or type long study paragraphs, lecture transcripts, topic outlines, or chapter excerpts here..."
              className="w-full h-44 bg-slate-950 border border-slate-800 rounded-2xl p-4 text-sm text-slate-100 placeholder-slate-600 focus:outline-none focus:border-indigo-500 transition-colors resize-none leading-relaxed"
            />
            <div className="flex justify-between text-xs text-slate-500 px-1">
              <span>Supports any length text material</span>
              <span>{textContent.length} characters</span>
            </div>
          </div>
        )}

        {/* Tab 3: Camera Live Capture */}
        {activeTab === 'camera' && (
          <div className="space-y-4">
            {isCameraActive ? (
              <div className="relative rounded-2xl overflow-hidden bg-black aspect-video flex items-center justify-center">
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  className="w-full h-full object-cover"
                />
                <div className="absolute bottom-4 flex items-center gap-3">
                  <button
                    onClick={captureCameraPhoto}
                    className="flex items-center gap-2 px-5 py-2.5 rounded-full bg-gradient-to-r from-indigo-500 to-cyan-500 text-white font-bold text-xs shadow-xl hover:scale-105 active:scale-95 transition-all"
                  >
                    <Camera className="h-4 w-4" />
                    <span>Capture Page</span>
                  </button>
                  <button
                    onClick={stopCamera}
                    className="px-4 py-2.5 rounded-full bg-slate-900/80 text-slate-300 text-xs font-semibold hover:bg-slate-800"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              <div className="text-center py-8 space-y-3">
                <p className="text-sm text-slate-300">Snap a quick photo of your physical book or notebook</p>
                <button
                  onClick={startCamera}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold shadow-lg"
                >
                  <Camera className="h-4 w-4" />
                  <span>Start Camera</span>
                </button>
              </div>
            )}
          </div>
        )}

        {/* Error Notification */}
        {errorMessage && (
          <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-start gap-2">
            <X className="h-4 w-4 text-rose-400 shrink-0 mt-0.5" />
            <span>{errorMessage}</span>
          </div>
        )}

        {/* Processing State Animated Banner */}
        {isProcessing && (
          <div className="p-5 rounded-2xl bg-indigo-950/60 border border-indigo-500/30 space-y-3 animate-pulse">
            <div className="flex items-center gap-3 text-indigo-300">
              <Loader2 className="h-5 w-5 animate-spin text-cyan-400" />
              <p className="text-sm font-semibold">KeyFlow AI is analyzing your study material...</p>
            </div>
            <div className="space-y-2 text-xs text-slate-400 pl-8">
              <div className={`flex items-center gap-2 ${processingStep >= 1 ? 'text-indigo-200' : ''}`}>
                <CheckCircle2 className={`h-3.5 w-3.5 ${processingStep >= 1 ? 'text-emerald-400' : 'text-slate-600'}`} />
                <span>Reading text content & converting images...</span>
              </div>
              <div className={`flex items-center gap-2 ${processingStep >= 2 ? 'text-indigo-200' : ''}`}>
                <CheckCircle2 className={`h-3.5 w-3.5 ${processingStep >= 2 ? 'text-emerald-400' : 'text-slate-600'}`} />
                <span>Extracting definitions, formulas, and key points...</span>
              </div>
              <div className={`flex items-center gap-2 ${processingStep >= 3 ? 'text-indigo-200' : ''}`}>
                <CheckCircle2 className={`h-3.5 w-3.5 ${processingStep >= 3 ? 'text-emerald-400' : 'text-slate-600'}`} />
                <span>Generating active recall flashcards, quiz, & AI tutor context...</span>
              </div>
            </div>
          </div>
        )}

        {/* Process Action Button */}
        <div className="flex items-center justify-between pt-2">
          <div className="flex sm:hidden items-center gap-2">
            <span className="text-xs text-slate-400">Subject:</span>
            <select
              value={subject}
              onChange={(e) => setSubject(e.target.value as SubjectCategory)}
              className="bg-slate-800 border border-slate-700 text-slate-200 text-xs rounded-xl px-2.5 py-1"
            >
              {SUBJECT_OPTIONS.map(opt => (
                <option key={opt} value={opt}>{opt}</option>
              ))}
            </select>
          </div>

          <button
            onClick={handleAnalyze}
            disabled={isProcessing}
            className={`w-full sm:w-auto ml-auto flex items-center justify-center gap-2 px-6 py-3 rounded-2xl font-bold text-sm text-white shadow-xl transition-all ${
              isProcessing
                ? 'bg-slate-800 text-slate-500 cursor-not-allowed'
                : 'bg-gradient-to-r from-indigo-500 via-indigo-600 to-cyan-500 hover:from-indigo-600 hover:to-cyan-600 shadow-indigo-600/30 hover:scale-[1.02] active:scale-[0.98]'
            }`}
          >
            {isProcessing ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Processing Material...</span>
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4 text-cyan-300" />
                <span>Generate Study Flow</span>
              </>
            )}
          </button>
        </div>

      </div>

      {/* Feature Highlights Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4">
        <div className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800/80 space-y-2">
          <div className="h-9 w-9 rounded-xl bg-indigo-500/10 flex items-center justify-center text-indigo-400">
            <BookOpen className="h-5 w-5" />
          </div>
          <h3 className="font-display font-bold text-sm text-white">Structured Study Notes</h3>
          <p className="text-xs text-slate-400 leading-relaxed">
            Automatically splits long paragraphs into key points, terms, formulas, and timeline events without changing original facts.
          </p>
        </div>

        <div className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800/80 space-y-2">
          <div className="h-9 w-9 rounded-xl bg-cyan-500/10 flex items-center justify-center text-cyan-400">
            <Sparkles className="h-5 w-5" />
          </div>
          <h3 className="font-display font-bold text-sm text-white">Personal AI Tutor</h3>
          <p className="text-xs text-slate-400 leading-relaxed">
            Get step-by-step explanations, real-world analogies, and answers grounded directly in your study session material.
          </p>
        </div>

        <div className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800/80 space-y-2">
          <div className="h-9 w-9 rounded-xl bg-emerald-500/10 flex items-center justify-center text-emerald-400">
            <Layers className="h-5 w-5" />
          </div>
          <h3 className="font-display font-bold text-sm text-white">Active Recall & Quizzes</h3>
          <p className="text-xs text-slate-400 leading-relaxed">
            3D flashcard flipper, instant multiple-choice quizzes, and memory recall drills to strengthen long-term retention.
          </p>
        </div>
      </div>

    </div>
  );
};
