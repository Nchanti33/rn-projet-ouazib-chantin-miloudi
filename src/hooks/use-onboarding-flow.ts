import { useCallback, useEffect, useState } from 'react';
import { BackHandler } from 'react-native';
import { successHaptic, tapHaptic } from '@/lib/haptics';
import { ONBOARDING_STEPS, canLeaveStep, type OnboardingAnswers } from '@/models/onboarding';

/** Controller of the onboarding: current step, answers given so far and the practice quest. */
export function useOnboardingFlow() {
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Partial<OnboardingAnswers>>({});
  const [demoDone, setDemoDone] = useState(false);

  const step = ONBOARDING_STEPS[index];

  const back = useCallback(() => setIndex((i) => Math.max(0, i - 1)), []);

  // Android back button: previous step instead of leaving the onboarding
  useEffect(() => {
    if (index === 0) return;
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      back();
      return true;
    });
    return () => subscription.remove();
  }, [index, back]);

  const answer = (change: Partial<OnboardingAnswers>) => {
    tapHaptic();
    setAnswers((prev) => ({ ...prev, ...change }));
    // The practice quest depends on the chosen attribute
    if (change.focus) setDemoDone(false);
  };

  const next = () => {
    if (step === 'demo' && !demoDone) {
      successHaptic();
      setDemoDone(true);
      return;
    }
    setIndex((i) => Math.min(ONBOARDING_STEPS.length - 1, i + 1));
  };

  return {
    step,
    index,
    answers,
    demoDone,
    canContinue: canLeaveStep(step, answers),
    answer,
    next,
    back,
  };
}
