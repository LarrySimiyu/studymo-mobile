export interface Tag {
  id: string;
  name: string;
  color: string | null;
}

export interface DocumentTag {
  documentId: string;
  tagId: string;
  tag: Tag;
}

export interface Folder {
  id: string;
  name: string;
  color: string | null;
  parentId: string | null;
  _count?: { documents: number };
  children?: Folder[];
}

export type DocumentType = 'pdf' | 'audio' | 'recording' | 'video_url';
export type DocumentStatus = 'processing' | 'complete' | 'failed';

export interface Document {
  id: string;
  userId: string;
  title: string;
  type: DocumentType;
  fileUrl: string | null;
  videoUrl: string | null;
  status: DocumentStatus;
  transcript: string | null;
  folderId: string | null;
  folder?: { id: string; name: string; color: string | null };
  tags?: DocumentTag[];
  createdAt: string;
  updatedAt: string;
}

export interface Note {
  id: string;
  userId: string;
  documentId: string;
  content: string;
  summary: string | null;
  keyTerms: string | null;
  isPublic: boolean;
  shareToken: string | null;
  createdAt: string;
  updatedAt: string;
  document?: { title: string };
}

export interface Flashcard {
  id: string;
  userId: string;
  documentId: string;
  front: string;
  back: string;
  createdAt: string;
}

export interface Quiz {
  id: string;
  userId: string;
  documentId: string;
  title: string;
  questions: string; // JSON string
  createdAt: string;
}

export type PodcastStatus = 'generating' | 'complete' | 'failed';
export type PodcastVoice = 'alloy' | 'echo' | 'fable' | 'onyx' | 'nova' | 'shimmer';

export interface Podcast {
  id: string;
  userId: string;
  documentId: string;
  title: string;
  lengthMins: number;
  voice: PodcastVoice;
  status: PodcastStatus;
  audioUrl: string | null;
  script: string | null;
  durationSecs: number | null;
  createdAt: string;
  updatedAt: string;
}

// Practice Exams
export interface ExamQuestion {
  number: number;
  type: 'multiple_choice' | 'short_answer' | 'true_false';
  question: string;
  options?: string[];
  correctAnswer?: string;
  explanation?: string;
  points: number;
}

export interface ExamSection {
  title: string;
  instructions: string;
  questions: ExamQuestion[];
}

export interface ExamContent {
  sections: ExamSection[];
  totalPoints: number;
  estimatedMinutes: number;
}

export interface PracticeExam {
  id: string;
  userId: string;
  title: string;
  documentIds: string; // JSON
  questions: string | ExamContent;
  createdAt: string;
  documents?: { id: string; title: string }[];
}

export interface PracticeExamAttempt {
  id: string;
  userId: string;
  practiceExamId: string;
  score: number;
  earnedPoints: number;
  totalPoints: number;
  answers: string; // JSON
  results: string; // JSON
  createdAt: string;
}

export interface GradingResult {
  correct: boolean;
  partialCredit: number;
  feedback: string;
}

// Study Plans
export interface StudyPlanDay {
  id: string;
  planId: string;
  dayNumber: number;
  date: string;
  title: string;
  topics: string; // JSON
  documentIds: string; // JSON
  completed: boolean;
  completedAt: string | null;
  createdAt: string;
}

export interface StudyPlan {
  id: string;
  userId: string;
  title: string;
  testDate: string;
  active: boolean;
  documentIds: string; // JSON
  schedule: string; // JSON
  createdAt: string;
  updatedAt: string;
  dayEntries?: StudyPlanDay[];
  daysUntilTest?: number;
}

// Tasks & Study Sessions
export interface Task {
  id: string;
  userId: string;
  documentId: string | null;
  document: { id: string; title: string; type: string } | null;
  tags: { tagId: string; tag: Tag }[];
  title: string;
  description: string | null;
  completed: boolean;
  completedAt: string | null;
  estimatedMins: number;
  elapsedMins: number;
  dueDate: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface StudySession {
  id: string;
  userId: string;
  mode: 'pomodoro' | 'timeblock';
  status: 'active' | 'completed' | 'abandoned';
  totalMins: number;
  breakMins: number;
  workMins: number;
  startedAt: string;
  endedAt: string | null;
}

// Analytics
export interface OverviewStats {
  totalDocuments: number;
  totalNotesGenerated: number;
  totalFlashcardsGenerated: number;
  totalQuizzesTaken: number;
  totalPracticeExamsTaken: number;
  totalMinsStudied: number;
  avgSessionMins: number;
  currentStreak: number;
  longestStreak: number;
  lastStudyDate: string | null;
  avgQuizScore: number;
  bestQuizScore: number;
  totalQuestionsAnswered: number;
  totalQuestionsCorrect: number;
  totalTasksCreated: number;
  totalTasksCompleted: number;
  taskCompletionRate: number;
  totalWeakTopics: number;
  resolvedWeakTopics: number;
  totalStudyPlans: number;
  activePlans: number;
  totalPlanDaysCompleted: number;
  totalPodcastsGenerated: number;
}

// Subscription
export interface SubscriptionStatus {
  status: string;
  plan: string | null;
  isActive: boolean;
  hasAccess: boolean;
  isTrial: boolean;
  trialEnd: string | null;
  daysLeftInTrial: number | null;
  currentPeriodEnd: string | null;
  cancelAtPeriodEnd: boolean;
  daysUntilRenewal: number | null;
}

// User Profile (from API)
export interface UserProfile {
  id: string;
  userId: string;
  gradeLevel: string | null;
  learningStyle: string | null;
  mainGoal: string | null;
  struggles: string | null;
  hoursPerWeek: number | null;
  gpa: number | null;
  goalGpa: number | null;
  onboardingComplete: boolean;
  createdAt: string;
  updatedAt: string;
}
