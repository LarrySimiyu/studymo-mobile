import type { ExamContent, ExamQuestion, PracticeExam } from '../types';

export interface QuizQuestion {
  type: 'multiple_choice' | 'short_answer' | 'true_false';
  question: string;
  options?: string[];
  correctAnswer: string;
  explanation: string;
}

/** Parse a JSON string into a quiz question array. Returns [] on any error. */
export function parseQuizQuestions(raw: string): QuizQuestion[] {
  try {
    return JSON.parse(raw);
  } catch {
    return [];
  }
}

/** Parse exam questions JSON (string or already-parsed object). Returns null on error. */
export function parseExamContent(exam: PracticeExam): ExamContent | null {
  try {
    return typeof exam.questions === 'string'
      ? (JSON.parse(exam.questions) as ExamContent)
      : (exam.questions as ExamContent);
  } catch {
    return null;
  }
}

/** Flatten all sections of an exam into a single question array. */
export function flattenExamQuestions(content: ExamContent): ExamQuestion[] {
  return content.sections.flatMap((s) => s.questions);
}

/** Count total questions across all sections of an exam. Returns 0 on error. */
export function countExamQuestions(exam: PracticeExam): number {
  try {
    const content = typeof exam.questions === 'string'
      ? (JSON.parse(exam.questions) as ExamContent)
      : (exam.questions as ExamContent);
    return content.sections?.reduce((sum, s) => sum + s.questions.length, 0) ?? 0;
  } catch {
    return 0;
  }
}

/** Calculate a percentage score, rounded to nearest integer. */
export function calcScore(earned: number, total: number): number {
  if (total === 0) return 0;
  return Math.round((earned / total) * 100);
}

/** Return a motivational message based on score percentage. */
export function getScoreMessage(score: number): string {
  if (score >= 90) return 'Excellent work!';
  if (score >= 75) return 'Great job!';
  if (score >= 60) return 'Good effort!';
  return 'Keep practicing!';
}
