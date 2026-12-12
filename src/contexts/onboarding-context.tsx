import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { loadOnboarding, saveOnboarding } from '@/services/onboarding-service';
import type { OnboardingAnswers } from '@/models/onboarding';

type OnboardingState =
  | { status: 'loading' }
  | { status: 'todo' }
  | { status: 'done'; answers: OnboardingAnswers | null };

type OnboardingContextValue = {
  state: OnboardingState;
  /** Null until the user has answered the questions (or if they skipped them). */
  answers: OnboardingAnswers | null;
  /** Without answers (Skip), the previous ones are kept. */
  finish: (answers?: OnboardingAnswers) => void;
};

const OnboardingContext = createContext<OnboardingContextValue | null>(null);

export function OnboardingProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<OnboardingState>({ status: 'loading' });
  const answers = state.status === 'done' ? state.answers : null;

  useEffect(() => {
    loadOnboarding()
      .then((stored) =>
        setState(stored ? { status: 'done', answers: stored.answers } : { status: 'todo' })
      )
      // Unreadable storage must never block the app
      .catch(() => setState({ status: 'done', answers: null }));
  }, []);

  const finish = useCallback(
    (newAnswers?: OnboardingAnswers) => {
      const next = newAnswers ?? answers;
      setState({ status: 'done', answers: next });
      // If saving fails, the onboarding is simply shown again next time
      saveOnboarding(next).catch(() => {});
    },
    [answers]
  );

  const value = useMemo(() => ({ state, answers, finish }), [state, answers, finish]);

  return <OnboardingContext.Provider value={value}>{children}</OnboardingContext.Provider>;
}

export function useOnboardingContext(): OnboardingContextValue {
  const ctx = useContext(OnboardingContext);
  if (!ctx) throw new Error('useOnboardingContext must be used inside <OnboardingProvider>');
  return ctx;
}
