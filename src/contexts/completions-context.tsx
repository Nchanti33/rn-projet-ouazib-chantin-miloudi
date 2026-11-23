import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import { fetchAllCompletions, logCompletion, deleteCompletion } from '@/services/completion-service';
import type { Completion } from '@/models/completion';

type CompletionsContextValue = {
  completions: Completion[];
  loading: boolean;
  addCompletion: (data: Omit<Completion, 'id'>) => Promise<Completion>;
  removeCompletion: (id: string) => Promise<void>;
  refresh: () => void;
};

const CompletionsContext = createContext<CompletionsContextValue>({
  completions: [],
  loading: false,
  addCompletion: async () => { throw new Error('CompletionsProvider missing'); },
  removeCompletion: async () => {},
  refresh: () => {},
});

export function CompletionsProvider({ children }: { children: ReactNode }) {
  const [completions, setCompletions] = useState<Completion[]>([]);
  const [loading, setLoading] = useState(true);
  const [reloadCount, setReloadCount] = useState(0);

  useEffect(() => {
    fetchAllCompletions()
      .then(setCompletions)
      .catch(() => setCompletions([]))
      .finally(() => setLoading(false));
  }, [reloadCount]);

  const refresh = useCallback(() => {
    setLoading(true);
    setReloadCount((c) => c + 1);
  }, []);

  const addCompletion = useCallback(async (data: Omit<Completion, 'id'>) => {
    const c = await logCompletion(data);
    setCompletions((prev) => [c, ...prev]);
    return c;
  }, []);

  const removeCompletion = useCallback(async (id: string) => {
    await deleteCompletion(id);
    setCompletions((prev) => prev.filter((c) => c.id !== id));
  }, []);

  return (
    <CompletionsContext.Provider value={{ completions, loading, addCompletion, removeCompletion, refresh }}>
      {children}
    </CompletionsContext.Provider>
  );
}

export function useCompletionsContext() {
  return useContext(CompletionsContext);
}
