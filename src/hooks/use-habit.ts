import { useCallback, useEffect, useState } from 'react';
import { fetchHabit, getCachedHabit } from '@/services/habit-service';
import { fetchCustomHabit } from '@/services/custom-habit-service';
import { isCustomHabitId } from '@/models/habit';
import type { Habit } from '@/models/habit';

type HabitDetailState =
  | { status: 'loading' }
  | { status: 'notFound' }
  | { status: 'success'; data: Habit };

export function useHabit(id: string) {
  const [state, setState] = useState<HabitDetailState>(() => {
    const cached = getCachedHabit(id);
    return cached ? { status: 'success', data: cached } : { status: 'loading' };
  });
  const [reloadCount, setReloadCount] = useState(0);

  useEffect(() => {
    // Opened from the catalogue: already on screen, nothing to load
    if (reloadCount === 0 && getCachedHabit(id)) return;
    (isCustomHabitId(id) ? fetchCustomHabit(id) : fetchHabit(id))
      .then((data) =>
        setState(data ? { status: 'success', data } : { status: 'notFound' })
      )
      .catch(() => setState({ status: 'notFound' }));
  }, [id, reloadCount]);

  const reload = useCallback(() => {
    setState({ status: 'loading' });
    setReloadCount((c) => c + 1);
  }, []);

  return { state, reload };
}
