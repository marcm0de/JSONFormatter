import { create } from 'zustand';

export type Tab = 'format' | 'tree' | 'diff' | 'typescript' | 'csv' | 'flatten' | 'yaml';
export type Theme = 'dark' | 'light';

interface HistoryEntry {
  id: string;
  input: string;
  timestamp: number;
  label: string;
}

interface AppState {
  input: string;
  setInput: (input: string) => void;
  tab: Tab;
  setTab: (tab: Tab) => void;
  minified: boolean;
  toggleMinified: () => void;
  theme: Theme;
  toggleTheme: () => void;
  diffInput: string;
  setDiffInput: (input: string) => void;
  jsonPath: string;
  setJsonPath: (path: string) => void;
  history: HistoryEntry[];
  addToHistory: (input: string) => void;
  loadFromHistory: (id: string) => void;
  clearHistory: () => void;
  error: string | null;
  setError: (error: string | null) => void;
}

function truncateLabel(input: string): string {
  try {
    const parsed = JSON.parse(input);
    const keys = Object.keys(parsed);
    if (keys.length > 0) return `{ ${keys.slice(0, 3).join(', ')}${keys.length > 3 ? '...' : ''} }`;
    if (Array.isArray(parsed)) return `Array[${parsed.length}]`;
    return input.slice(0, 40);
  } catch {
    return input.slice(0, 40);
  }
}

export const useStore = create<AppState>((set, get) => ({
  input: '',
  setInput: (input) => {
    set({ input });
    // Auto-validate
    if (input.trim()) {
      try {
        JSON.parse(input);
        set({ error: null });
      } catch (e) {
        set({ error: (e as Error).message });
      }
    } else {
      set({ error: null });
    }
  },
  tab: 'format',
  setTab: (tab) => set({ tab }),
  minified: false,
  toggleMinified: () => set((s) => ({ minified: !s.minified })),
  theme: 'dark',
  toggleTheme: () => set((s) => ({ theme: s.theme === 'dark' ? 'light' : 'dark' })),
  diffInput: '',
  setDiffInput: (diffInput) => set({ diffInput }),
  jsonPath: '',
  setJsonPath: (jsonPath) => set({ jsonPath }),
  history: [],
  addToHistory: (input) => {
    if (!input.trim()) return;
    const entry: HistoryEntry = {
      id: Date.now().toString(),
      input,
      timestamp: Date.now(),
      label: truncateLabel(input),
    };
    set((s) => ({
      history: [entry, ...s.history.filter((h) => h.input !== input)].slice(0, 10),
    }));
  },
  loadFromHistory: (id) => {
    const entry = get().history.find((h) => h.id === id);
    if (entry) set({ input: entry.input });
  },
  clearHistory: () => set({ history: [] }),
  error: null,
  setError: (error) => set({ error }),
}));
