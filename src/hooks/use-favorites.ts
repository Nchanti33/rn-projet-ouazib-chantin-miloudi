import { useCallback, useEffect, useState } from 'react';
import {
  addFavorite,
  fetchFavorites,
  removeFavorite,
  updateFavoriteNote,
} from '@/services/favorites-service';
import { useAuthContext } from '@/contexts/auth-context';
import type { Favorite } from '@/models/favorite';
import type { HabitCategory } from '@/models/habit';

type FavoritesState =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'success'; data: Favorite[] };

type HabitRef = { id: string; name: string; category: HabitCategory; xpReward: number };

export function useFavorites() {
  const { authState } = useAuthContext();
  const [state, setState] = useState<FavoritesState>({ status: 'idle' });
  const [reloadCount, setReloadCount] = useState(0);

  const userId = authState.status === 'authenticated' ? authState.user.uid : null;

  // Derived state: reset when userId changes (setState-during-render pattern)
  const [prevUserId, setPrevUserId] = useState<string | null>(null);
  if (userId !== prevUserId) {
    setPrevUserId(userId);
    setState(userId ? { status: 'loading' } : { status: 'idle' });
  }

  useEffect(() => {
    if (!userId) return;
    fetchFavorites(userId)
      .then((data) => setState({ status: 'success', data }))
      .catch((e) =>
        setState({ status: 'error', message: e instanceof Error ? e.message : 'Error' })
      );
  }, [userId, reloadCount]);

  const reload = useCallback(() => {
    setState({ status: 'loading' });
    setReloadCount((c) => c + 1);
  }, []);

  const add = useCallback(
    async (habit: HabitRef) => {
      if (!userId) return;
      const fav = await addFavorite(userId, habit);
      setState((prev) =>
        prev.status === 'success' ? { ...prev, data: [fav, ...prev.data] } : prev
      );
    },
    [userId]
  );

  const remove = useCallback(async (id: string) => {
    await removeFavorite(id);
    setState((prev) =>
      prev.status === 'success' ? { ...prev, data: prev.data.filter((f) => f.id !== id) } : prev
    );
  }, []);

  const updateNote = useCallback(async (id: string, note: string) => {
    await updateFavoriteNote(id, note);
    setState((prev) =>
      prev.status === 'success'
        ? { ...prev, data: prev.data.map((f) => (f.id === id ? { ...f, note } : f)) }
        : prev
    );
  }, []);

  const isFavorite = useCallback(
    (habitId: string) =>
      state.status === 'success' && state.data.some((f) => f.habitId === habitId),
    [state]
  );

  const getFavoriteId = useCallback(
    (habitId: string) =>
      state.status === 'success'
        ? state.data.find((f) => f.habitId === habitId)?.id
        : undefined,
    [state]
  );

  return { state, reload, add, remove, updateNote, isFavorite, getFavoriteId };
}
