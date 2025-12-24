import { create } from 'zustand';
import type { QueryMessage } from '@/types';

interface QueryState {
  messages: QueryMessage[];
  isLoading: boolean;
  isDbReady: boolean;
  error: string | null;
  addMessage: (message: Omit<QueryMessage, 'id' | 'timestamp'>) => void;
  setLoading: (loading: boolean) => void;
  setDbReady: (ready: boolean) => void;
  setError: (error: string | null) => void;
  clearMessages: () => void;
}

export const useQueryStore = create<QueryState>((set) => ({
  messages: [],
  isLoading: false,
  isDbReady: false,
  error: null,

  addMessage: (message) =>
    set((state) => ({
      messages: [
        ...state.messages,
        {
          ...message,
          id: crypto.randomUUID(),
          timestamp: new Date(),
        },
      ],
    })),

  setLoading: (loading) => set({ isLoading: loading }),
  setDbReady: (ready) => set({ isDbReady: ready }),
  setError: (error) => set({ error }),
  clearMessages: () => set({ messages: [] }),
}));
