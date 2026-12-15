import { useCallback, useEffect, useState } from 'react';
import { useCustomHabitsContext } from '@/contexts/custom-habits-context';
import { fetchCustomHabit } from '@/services/custom-habit-service';
import type { Habit } from '@/models/habit';

type HabitDetailState =
  | { status: 'loading' }
  | { status: 'notFound' }
  | { status: 'success'; data: Habit };

export function useHabit(id: string) {
  const { habits } = useCustomHabitsContext();
  const [state, setState] = useState<HabitDetailState>(() => {
    const known = habits.find((h) => h.id === id);
    return known ? { status: 'success', data: known } : { status: 'loading' };
  });
  const [reloadCount, setReloadCount] = useState(0);
  const [initiallyKnown] = useState(() => habits.some((h) => h.id === id));

  useEffect(() => {
    // Opened from the catalogue: already on screen, nothing to load
    if (reloadCount === 0 && initiallyKnown) return;
    let cancelled = false;
    fetchCustomHabit(id)
      .then((data) => {
        if (!cancelled) setState(data ? { status: 'success', data } : { status: 'notFound' });
      })
      .catch(() => {
        if (!cancelled) setState({ status: 'notFound' });
      });
    return () => {
      cancelled = true;
    };
  }, [id, reloadCount, initiallyKnown]);

  const reload = useCallback(() => {
    setState({ status: 'loading' });
    setReloadCount((c) => c + 1);
  }, []);

  return { state, reload };
}
