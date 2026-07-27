export type SubjectCategory = 
  | 'Biology & Medicine'
  | 'Physics & Chemistry'
  | 'Mathematics & Logic'
  | 'History & Social Studies'
  | 'Literature & Language'
  | 'Computer Science & Tech'
  | 'Business & Economics'
  | 'General';

export interface Definition {
  id: string;
  term: string;
  definition: string;
  example?: string;
  mastered?: boolean;
}

export interface Formula {
  id: string;
  name: string;
  equation: string;
  variables: string[];
  explanation: string;
}

export interface EntityEvent {
  id: string;
  name: string;
  type: 'date' | 'person' | 'place' | 'event' | 'term';
  details: string;
}

export interface ConceptDiagram {
  id: string;
  title: string;
  steps: {
    stepNumber: number;
    title: string;
    description: string;
  }[];
}

export interface StructuredNotes {
  title: string;
  subject: SubjectCategory;
  overview: string;
  keyPoints: string[];
  definitions: Definition[];
  formulas: Formula[];
  keywords: string[];
  entities: EntityEvent[];
  conceptDiagrams: ConceptDiagram[];
  summaryParagraph: string;
}

export interface Flashcard {
  id: string;
  front: string;
  back: string;
  category: string;
  difficulty: 'easy' | 'medium' | 'hard';
  lastReviewed?: string;
  status: 'new' | 'learning' | 'mastered' | 'review';
}

export interface QuizQuestion {
  id: string;
  type: 'multiple-choice' | 'true-false' | 'fill-blank' | 'short-answer';
  question: string;
  options?: string[];
  correctAnswer: string;
  explanation: string;
}

export interface ActiveRecallDrill {
  id: string;
  prompt: string;
  keyConceptsExpected: string[];
  sampleAnswer: string;
}

export interface TutorMessage {
  id: string;
  sender: 'user' | 'tutor';
  text: string;
  timestamp: string;
  suggestedFollowups?: string[];
}

export interface StudySession {
  id: string;
  title: string;
  createdAt: string;
  lastStudiedAt: string;
  subject: SubjectCategory;
  rawText?: string;
  sourceType: 'image' | 'text' | 'file' | 'sample';
  imagePreviewUrl?: string;
  notes: StructuredNotes;
  flashcards: Flashcard[];
  quizQuestions: QuizQuestion[];
  recallDrills: ActiveRecallDrill[];
  tutorHistory: TutorMessage[];
  progress: {
    cardsMastered: number;
    totalCards: number;
    quizBestScore: number; // percentage
    quizAttempts: number;
  };
}

export interface UserStats {
  studyStreakDays: number;
  lastStudyDate: string;
  totalMaterialsProcessed: number;
  totalCardsMastered: number;
  totalQuizzesCompleted: number;
  totalMinutesStudied: number;
  isPro?: boolean;
  proSubscriptionDate?: string;
  dailyChatCount?: number;
  dailyImageCount?: number;
  lastUsageDate?: string;
}
