import { api } from './api';
import { getIdToken } from './firebase';

const API_URL = process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:3000';

export interface TutorMessage {
  id: string;
  sessionId: string;
  role: 'user' | 'assistant';
  content: string;
  createdAt: string;
}

export interface TutorSessionNote {
  id: string;
  summary: string | null;
  document: { id: string; title: string };
}

export interface TutorSession {
  id: string;
  title: string;
  mode: 'tutor' | 'helper';
  noteIds: string[];
  messageCount: number;
  lastMessage: string | null;
  createdAt: string;
  updatedAt: string;
  messages?: TutorMessage[];
  notes?: TutorSessionNote[];
}

// ─── REST API ─────────────────────────────────────────────────────────────────

export const tutorService = {
  createSession: (noteIds: string[] = []) =>
    api.post<TutorSession>('/tutor', { noteIds, mode: 'tutor' }),

  getSessions: () =>
    api.get<TutorSession[]>('/tutor'),

  getSession: (id: string) =>
    api.get<TutorSession>(`/tutor/${id}`),

  updateNotes: (id: string, noteIds: string[]) =>
    api.patch<TutorSession>(`/tutor/${id}/notes`, { noteIds }),

  deleteSession: (id: string) =>
    api.delete<{ success: boolean }>(`/tutor/${id}`),
};

// ─── SSE Streaming ────────────────────────────────────────────────────────────

/**
 * Stream a tutor chat message using the same ReadableStream pattern as the web.
 * Compatible with React Native 0.73+ (Hermes engine).
 */
export async function streamTutorChat(
  sessionId: string,
  message: string,
  onDelta: (text: string) => void,
  onDone: () => void
): Promise<void> {
  const token = await getIdToken();

  const response = await fetch(`${API_URL}/tutor/${sessionId}/chat`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ message }),
  });

  if (!response.ok || !response.body) {
    throw new Error(`Stream failed: HTTP ${response.status}`);
  }

  const reader = (response.body as ReadableStream<Uint8Array>).getReader();
  const decoder = new TextDecoder();
  let buffer = '';

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split('\n');
    buffer = lines.pop() ?? '';

    for (const line of lines) {
      if (!line.startsWith('data: ')) continue;
      try {
        const data = JSON.parse(line.slice(6));
        if (data.delta) onDelta(data.delta);
        if (data.done) onDone();
      } catch {
        // Ignore malformed lines
      }
    }
  }
}
