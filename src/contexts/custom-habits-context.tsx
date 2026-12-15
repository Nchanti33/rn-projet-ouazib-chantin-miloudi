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
  createCustomHabit,
  deleteCustomHabit,
  fetchUserCustomHabits,
  updateCustomHabit,
} from '@/services/custom-habit-service';
import { XP_BY_DIFFICULTY, type Habit, type HabitInput } from '@/models/habit';
import { getCustomStatGains } from '@/models/rewards';
import { getErrorMessage } from '@/lib/errors';

export type CustomHabitsState =
  | { status: 'guest' }
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'success'; data: Habit[] };

type CustomHabitsContextValue = {
  state: CustomHabitsState;
  /** Habits created by the signed-in user (empty when not loaded). */
  habits: Habit[];
  createHabit: (input: HabitInput) => Promise<Habit>;
  updateHabit: (id: string, input: HabitInput) => Promise<void>;
  deleteHabit: (id: string) => Promise<void>;
  refresh: () => void;
};

const CustomHabitsContext = createContext<CustomHabitsContextValue | null>(null);

function errorMessage(e: unknown): string {
  return getErrorMessage(e, 'Could not load your quests');
}

export function CustomHabitsProvider({ children }: { children: ReactNode }) {
  const { authState } = useAuthContext();
  const userId = authState.status === 'authenticated' ? authState.user.uid : null;

  const [state, setState] = useState<CustomHabitsState>({ status: 'loading' });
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
    fetchUserCustomHabits(userId)
      .then((data) => {
        if (!cancelled) setState({ status: 'success', data });
      })
      .catch((e) => {
        if (!cancelled) setState({ status: 'error', message: errorMessage(e) });
      });
    return () => {
      cancelled = true;
    };
  }, [userId, reloadCount]);

  const refresh = useCallback(() => {
    if (userId) setReloadCount((c) => c + 1);
  }, [userId]);

  const createHabit = useCallback(
    async (input: HabitInput) => {
      if (!userId) throw new Error('You must be signed in to create a quest');
      const created = await createCustomHabit(userId, input);
      setState((prev) =>
        prev.status === 'success' ? { ...prev, data: [created, ...prev.data] } : prev
      );
      return created;
    },
    [userId]
  );

  const updateHabit = useCallback(async (id: string, input: HabitInput) => {
    await updateCustomHabit(id, input);
    setState((prev) =>
      prev.status === 'success'
        ? {
            ...prev,
            data: prev.data.map((h) =>
              h.id === id
                ? {
                    ...h,
                    ...input,
                    name: input.name.trim(),
                    description: input.description.trim(),
                    xpReward: XP_BY_DIFFICULTY[input.difficulty],
                    statGains: getCustomStatGains(input.category, input.difficulty),
                  }
                : h
            ),
          }
        : prev
    );
  }, []);

  const deleteHabit = useCallback(async (id: string) => {
    await deleteCustomHabit(id);
    setState((prev) =>
      prev.status === 'success' ? { ...prev, data: prev.data.filter((h) => h.id !== id) } : prev
    );
  }, []);

  const value = useMemo<CustomHabitsContextValue>(
    () => ({
      state,
      habits: state.status === 'success' ? state.data : [],
      createHabit,
      updateHabit,
      deleteHabit,
      refresh,
    }),
    [state, createHabit, updateHabit, deleteHabit, refresh]
  );

  return <CustomHabitsContext.Provider value={value}>{children}</CustomHabitsContext.Provider>;
}

export function useCustomHabitsContext(): CustomHabitsContextValue {
  const ctx = useContext(CustomHabitsContext);
  if (!ctx) throw new Error('useCustomHabitsContext must be used inside <CustomHabitsProvider>');
  return ctx;
}
