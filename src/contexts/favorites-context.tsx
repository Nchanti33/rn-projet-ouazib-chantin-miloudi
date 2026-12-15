import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import {
  addFavorite,
  fetchFavorites,
  removeFavorite,
  updateFavoriteNote,
} from '@/services/favorites-service';
import { useAuthContext } from '@/contexts/auth-context';
import type { Favorite } from '@/models/favorite';
import type { Habit } from '@/models/habit';
import { getErrorMessage } from '@/lib/errors';

export type FavoritesState =
  | { status: 'guest' }
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'success'; data: Favorite[] };

type FavoritesContextValue = {
  state: FavoritesState;
  /** Favorites of the signed-in user (empty when not loaded). */
  favorites: Favorite[];
  add: (habit: Habit) => Promise<void>;
  updateNote: (id: string, note: string) => Promise<void>;
  remove: (id: string) => Promise<void>;
  refresh: () => void;
};

const FavoritesContext = createContext<FavoritesContextValue | null>(null);

/**
 * Favorites shared by the catalogue (filter), the quest detail (heart) and the profile (list):
 * a quest saved on one screen shows up on the others right away.
 */
export function FavoritesProvider({ children }: { children: ReactNode }) {
  const { authState } = useAuthContext();
  const userId = authState.status === 'authenticated' ? authState.user.uid : null;

  const [state, setState] = useState<FavoritesState>({ status: 'loading' });
  const [reloadCount, setReloadCount] = useState(0);

  // Reset whenever the signed-in user changes (login / logout / switch account)
  const authKey = userId ?? authState.status;
  const [prevAuthKey, setPrevAuthKey] = useState<string | null>(null);
  if (authKey !== prevAuthKey) {
    setPrevAuthKey(authKey);
    setState(authState.status === 'guest' ? { status: 'guest' } : { status: 'loading' });
  }

  useEffect(() => {
    if (!userId) return;
    let cancelled = false;
    fetchFavorites(userId)
      .then((data) => {
        if (!cancelled) setState({ status: 'success', data });
      })
      .catch((e) => {
        if (!cancelled) {
          setState({ status: 'error', message: getErrorMessage(e, 'Could not load your saved quests') });
        }
      });
    return () => {
      cancelled = true;
    };
  }, [userId, reloadCount]);

  const refresh = useCallback(() => setReloadCount((c) => c + 1), []);

  const add = useCallback(
    async (habit: Habit) => {
      if (!userId) return;
      const created = await addFavorite(userId, habit);
      setState((prev) =>
        prev.status === 'success' ? { ...prev, data: [created, ...prev.data] } : prev
      );
    },
    [userId]
  );

  const updateNote = useCallback(async (id: string, note: string) => {
    const trimmed = note.trim();
    await updateFavoriteNote(id, trimmed);
    setState((prev) =>
      prev.status === 'success'
        ? { ...prev, data: prev.data.map((f) => (f.id === id ? { ...f, note: trimmed } : f)) }
        : prev
    );
  }, []);

  const remove = useCallback(async (id: string) => {
    await removeFavorite(id);
    setState((prev) =>
      prev.status === 'success' ? { ...prev, data: prev.data.filter((f) => f.id !== id) } : prev
    );
  }, []);

  const value = useMemo<FavoritesContextValue>(
    () => ({
      state,
      favorites: state.status === 'success' ? state.data : [],
      add,
      updateNote,
      remove,
      refresh,
    }),
    [state, add, updateNote, remove, refresh]
  );

  return <FavoritesContext.Provider value={value}>{children}</FavoritesContext.Provider>;
}

export function useFavoritesContext(): FavoritesContextValue {
  const ctx = useContext(FavoritesContext);
  if (!ctx) throw new Error('useFavoritesContext must be used inside <FavoritesProvider>');
  return ctx;
}
