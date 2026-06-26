import { api } from './api';
import { Document, Note, Flashcard, Quiz, Tag, Podcast } from '../types';

// ─── Documents ────────────────────────────────────────────────────────────────

export const documentsService = {
  getCount: () =>
    api.get<{ count: number }>('/documents/count'),

  getAll: (params?: { tagId?: string; search?: string; type?: string }) => {
    const query = new URLSearchParams();
    if (params?.tagId) query.set('tagId', params.tagId);
    if (params?.search) query.set('search', params.search);
    if (params?.type) query.set('type', params.type);
    const qs = query.toString();
    return api.get<Document[]>(`/documents${qs ? `?${qs}` : ''}`);
  },

  getById: (id: string) =>
    api.get<Document>(`/documents/${id}`),

  uploadFile: (file: { uri: string; name: string; type: string }, title: string) => {
    const formData = new FormData();
    formData.append('file', { uri: file.uri, name: file.name, type: file.type } as any);
    formData.append('title', title);
    return api.postForm<Document>('/documents/upload', formData);
  },

  uploadVideo: (url: string, title: string) =>
    api.post<Document>('/documents/video', { url, title }),

  rename: (id: string, title: string) =>
    api.patch<Document>(`/documents/${id}/title`, { title }),

  delete: (id: string) =>
    api.delete<void>(`/documents/${id}`),

  addTag: (id: string, tagId: string) =>
    api.post<Document>(`/documents/${id}/tags`, { tagId }),

  removeTag: (id: string, tagId: string) =>
    api.delete<void>(`/documents/${id}/tags/${tagId}`),
};

// ─── Notes ────────────────────────────────────────────────────────────────────

export const notesService = {
  createBlank: (title?: string) =>
    api.post<{ documentId: string; noteId: string }>('/notes/blank', { title }),

  getAll: () =>
    api.get<Note[]>('/notes'),

  getByDocument: (documentId: string) =>
    api.get<Note>(`/notes/${documentId}`),

  update: (id: string, content: string) =>
    api.patch<Note>(`/notes/${id}`, { content }),
};

// ─── Flashcards ───────────────────────────────────────────────────────────────

export const flashcardsService = {
  getByDocument: (documentId: string) =>
    api.get<Flashcard[]>(`/flashcards/${documentId}`),

  generate: (documentId: string) =>
    api.post<Flashcard[]>(`/flashcards/${documentId}/generate`, {}),
};

// ─── Quizzes ──────────────────────────────────────────────────────────────────

export const quizzesService = {
  getByDocument: (documentId: string) =>
    api.get<Quiz>(`/quizzes/${documentId}`),

  generate: (documentId: string, questionTypes?: string[]) =>
    api.post<Quiz>(`/quizzes/${documentId}/generate`, { questionTypes }),

  submitAttempt: (id: string, score: number, answers: unknown) =>
    api.post(`/quizzes/${id}/attempt`, { score, answers }),
};

// ─── Tags ─────────────────────────────────────────────────────────────────────

export const tagsService = {
  getAll: () =>
    api.get<Tag[]>('/tags'),

  create: (name: string, color?: string) =>
    api.post<Tag>('/tags', { name, color }),
};

// ─── Podcasts ─────────────────────────────────────────────────────────────────

export const podcastsService = {
  getByDocument: (documentId: string) =>
    api.get<Podcast[]>(`/podcasts/document/${documentId}`),

  create: (documentId: string, lengthMins: 5 | 10 | 15, voice: string) =>
    api.post<Podcast>('/podcasts', { documentId, lengthMins, voice }),

  getById: (id: string) =>
    api.get<Podcast>(`/podcasts/${id}`),

  delete: (id: string) =>
    api.delete<{ success: boolean }>(`/podcasts/${id}`),
};
