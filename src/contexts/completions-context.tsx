import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { useAuthContext } from '@/contexts/auth-context';
import {
  deleteCompletion,
  fetchUserCompletions,
  logCompletion,
  updateCompletion,
} from '@/services/completion-service';
import {
  clearPendingPractice,
  loadPendingPractice,
} from '@/services/onboarding-service';
import { applyRewards, fetchProfile } from '@/services/profile-service';
import type { Completion, NewCompletion } from '@/models/completion';
import { getErrorMessage } from '@/lib/errors';

export type CompletionsState =
  | { status: 'guest' }
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'success'; data: Completion[] };

type CompletionsContextValue = {
  state: CompletionsState;
  /** Completions of the signed-in user (empty when not loaded). */
  completions: Completion[];
  /** True while a background refresh runs (data already on screen). */
  refreshing: boolean;
  addCompletion: (data: Omit<NewCompletion, 'userId'>) => Promise<Completion>;
  editNote: (id: string, note: string) => Promise<void>;
  removeCompletion: (completion: Completion) => Promise<void>;
  refresh: () => void;
};

const CompletionsContext = createContext<CompletionsContextValue | null>(null);

function errorMessage(e: unknown): string {
  return getErrorMessage(e, 'Could not load your journal');
}

export function CompletionsProvider({ children }: { children: ReactNode }) {
  const { authState } = useAuthContext();
  const userId = authState.status === 'authenticated' ? authState.user.uid : null;

  const [state, setState] = useState<CompletionsState>({ status: 'loading' });
  const [refreshing, setRefreshing] = useState(false);
  const [reloadCount, setReloadCount] = useState(0);

  // Reset the shared data whenever the signed-in user changes (login / logout / switch account)
  const authKey = userId ?? authState.status;
  const [prevAuthKey, setPrevAuthKey] = useState<string | null>(null);
  if (authKey !== prevAuthKey) {
    setPrevAuthKey(authKey);
    setState(authState.status === 'guest' ? { status: 'guest' } : { status: 'loading' });
  }

  useEffect(() => {
    if (!userId) return;
    let cancelled = false;
    fetchUserCompletions(userId)
      .then((data) => {
        if (!cancelled) setState({ status: 'success', data });
      })
      .catch((e) => {
        if (!cancelled) setState({ status: 'error', message: errorMessage(e) });
      })
      .finally(() => {
        if (!cancelled) setRefreshing(false);
      });
    return () => {
      cancelled = true;
    };
  }, [userId, reloadCount]);

  // The practice quest of the onboarding is written to the journal as soon as there is an
  // account to write it to (right away, or after the user signs up / in).
  useEffect(() => {
    if (!userId) return;
    let cancelled = false;
    let retry: ReturnType<typeof setTimeout> | undefined;

    (async () => {
      const pending = await loadPendingPractice();
      if (!pending || cancelled) return;
      // Just after a sign-up the profile may not exist yet: its XP would be lost, so wait
      const profile = await fetchProfile(userId);
      if (!profile) {
        if (!cancelled) retry = setTimeout(() => setReloadCount((c) => c + 1), 1500);
        return;
      }
      if (cancelled) return;
      // Cleared first: a second run can never log it twice
      await clearPendingPractice();
      const created = await logCompletion({
        ...pending,
        username: profile.username,
        habitId: 'onboarding-practice',
        userId,
      });
      await applyRewards(userId, { xp: created.xpEarned, stats: created.statGains }, 1);
      if (!cancelled) setReloadCount((c) => c + 1);
    })().catch(() => {
      // Not critical: the practice quest is a bonus, the app works without it
    });

    return () => {
      cancelled = true;
      if (retry) clearTimeout(retry);
    };
  }, [userId, reloadCount]);

  const refresh = useCallback(() => {
    if (!userId) return;
    // Keep the current list visible during a refresh; only show a full loader after an error
    setState((prev) => (prev.status === 'error' ? { status: 'loading' } : prev));
    setRefreshing(true);
    setReloadCount((c) => c + 1);
  }, [userId]);

  const addCompletion = useCallback(
    async (data: Omit<NewCompletion, 'userId'>) => {
      if (!userId) throw new Error('You must be signed in to complete a quest');
      const created = await logCompletion({ ...data, userId });
      await applyRewards(userId, { xp: created.xpEarned, stats: created.statGains }, 1);
      setState((prev) =>
        prev.status === 'success' ? { ...prev, data: [created, ...prev.data] } : prev
      );
      return created;
    },
    [userId]
  );

  const editNote = useCallback(async (id: string, note: string) => {
    const trimmed = note.trim();
    await updateCompletion(id, { note: trimmed });
    setState((prev) =>
      prev.status === 'success'
        ? { ...prev, data: prev.data.map((c) => (c.id === id ? { ...c, note: trimmed } : c)) }
        : prev
    );
  }, []);

  const removeCompletion = useCallback(
    async (completion: Completion) => {
      await deleteCompletion(completion.id);
      // A cancelled quest takes its XP and stat points back
      if (userId) {
        await applyRewards(userId, { xp: completion.xpEarned, stats: completion.statGains }, -1);
      }
      setState((prev) =>
        prev.status === 'success'
          ? { ...prev, data: prev.data.filter((c) => c.id !== completion.id) }
          : prev
      );
    },
    [userId]
  );

  const value = useMemo<CompletionsContextValue>(
    () => ({
      state,
      completions: state.status === 'success' ? state.data : [],
      refreshing,
      addCompletion,
      editNote,
      removeCompletion,
      refresh,
    }),
    [state, refreshing, addCompletion, editNote, removeCompletion, refresh]
  );

  return <CompletionsContext.Provider value={value}>{children}</CompletionsContext.Provider>;
}

export function useCompletionsContext(): CompletionsContextValue {
  const ctx = useContext(CompletionsContext);
  if (!ctx) throw new Error('useCompletionsContext must be used inside <CompletionsProvider>');
  return ctx;
}
