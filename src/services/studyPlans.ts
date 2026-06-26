import { api } from './api';
import type { StudyPlan, StudyPlanDay } from '../types';

export const studyPlansService = {
  getAll: () => api.get<StudyPlan[]>('/study-plans'),
  create: (data: { title: string; testDate: string; documentIds: string[] }) =>
    api.post<StudyPlan>('/study-plans', data),
  getById: (id: string) => api.get<StudyPlan>(`/study-plans/${id}`),
  completeDay: (planId: string, dayId: string) =>
    api.patch<StudyPlanDay>(`/study-plans/${planId}/days/${dayId}/complete`, {}),
  incompleteDay: (planId: string, dayId: string) =>
    api.patch<StudyPlanDay>(`/study-plans/${planId}/days/${dayId}/incomplete`, {}),
  delete: (id: string) => api.delete<void>(`/study-plans/${id}`),
};
