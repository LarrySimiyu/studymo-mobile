import { api } from './api';
import type { PracticeExam, PracticeExamAttempt, GradingResult } from '../types';

export interface PracticeExamProgress {
  id: string;
  practiceExamId: string;
  answers: Record<number, string>;
  updatedAt: string;
}

export const practiceExamsService = {
  getAll: () => api.get<PracticeExam[]>('/practice-exams'),
  create: (data: { title: string; documentIds: string[]; questionTypes: string[]; durationMinutes: number }) =>
    api.post<PracticeExam>('/practice-exams', data),
  getById: (id: string) => api.get<PracticeExam>(`/practice-exams/${id}`),
  delete: (id: string) => api.delete<void>(`/practice-exams/${id}`),
  gradeAnswer: (data: { question: string; correctAnswer: string; userAnswer: string }) =>
    api.post<GradingResult>('/practice-exams/grade-answer', data),
  submitAttempt: (id: string, data: {
    score: number;
    earnedPoints: number;
    totalPoints: number;
    answers: Record<number, string>;
    results: Record<number, GradingResult>;
  }) => api.post<PracticeExamAttempt>(`/practice-exams/${id}/attempt`, data),
  saveProgress: (id: string, answers: Record<number, string>) =>
    api.put<PracticeExamProgress>(`/practice-exams/${id}/progress`, { answers }),
  getProgress: (id: string) =>
    api.get<PracticeExamProgress | null>(`/practice-exams/${id}/progress`),
  getAttempts: (id: string) =>
    api.get<PracticeExamAttempt[]>(`/practice-exams/${id}/attempts`),
};
