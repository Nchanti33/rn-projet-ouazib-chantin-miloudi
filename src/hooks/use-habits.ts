import { useCallback, useEffect, useState } from 'react';
import { fetchHabits } from '@/services/habit-service';
import type { Habit } from '@/models/habit';

type HabitsState =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'success'; data: Habit[] };

export function useHabits() {
  const [state, setState] = useState<HabitsState>({ status: 'loading' });
  const [reloadCount, setReloadCount] = useState(0);

  useEffect(() => {
    fetchHabits()
      .then((data) => setState({ status: 'success', data }))
      .catch((e) =>
        setState({
          status: 'error',
          message: e instanceof Error ? e.message : 'Unknown error',
        })
      );
  }, [reloadCount]);

  const reload = useCallback(() => {
    setState({ status: 'loading' });
    setReloadCount((c) => c + 1);
  }, []);

  return { state, reload };
}
