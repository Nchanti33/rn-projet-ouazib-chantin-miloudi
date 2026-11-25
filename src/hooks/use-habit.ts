import { useCallback, useEffect, useState } from 'react';
import { fetchHabit } from '@/services/habit-service';
import { fetchCustomHabit } from '@/services/custom-habit-service';
import { isCustomHabitId } from '@/models/habit';
import type { Habit } from '@/models/habit';

type HabitDetailState =
  | { status: 'loading' }
  | { status: 'notFound' }
  | { status: 'success'; data: Habit };

export function useHabit(id: string) {
  const [state, setState] = useState<HabitDetailState>({ status: 'loading' });
  const [reloadCount, setReloadCount] = useState(0);

  useEffect(() => {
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
