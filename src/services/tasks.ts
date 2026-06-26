import { api } from './api';
import type { Task, StudySession } from '../types';

export const tasksService = {
  getAll: (params?: { completed?: boolean }) => {
    const qs = params?.completed !== undefined ? `?completed=${params.completed}` : '';
    return api.get<Task[]>(`/tasks${qs}`);
  },
  create: (data: { title: string; dueDate?: string }) =>
    api.post<Task>('/tasks', data),
  update: (id: string, data: Partial<{ title: string; completed: boolean; dueDate: string | null }>) =>
    api.patch<Task>(`/tasks/${id}`, data),
  delete: (id: string) => api.delete<void>(`/tasks/${id}`),
};

export const studySessionsService = {
  start: (data: { mode: 'pomodoro' | 'timeblock'; workMins?: number; breakMins?: number }) =>
    api.post<StudySession>('/study-sessions', data),
  getActive: () => api.get<StudySession | null>('/study-sessions/active'),
  end: (id: string, data: { totalElapsedMins: number; taskEntries: { id: string; elapsedMins: number; completed: boolean }[] }) =>
    api.post<StudySession>(`/study-sessions/${id}/end`, data),
  abandon: (id: string) => api.post<StudySession>(`/study-sessions/${id}/abandon`, {}),
};
