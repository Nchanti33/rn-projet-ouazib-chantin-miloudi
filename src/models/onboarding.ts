import type { Habit } from './habit';
import type { StatKey } from './stats';

export type Obstacle = 'motivation' | 'progress' | 'start' | 'time';

/** What the user told us during the onboarding. */
export type OnboardingAnswers = {
  /** Attribute they want to improve first. */
  focus: StatKey;
  obstacle: Obstacle;
  /** Number of quests per day they commit to. */
  dailyGoal: number;
};

/** The RADAR structure: one step per letter, always in this order. */
export const ONBOARDING_STEPS = [
  'collect', // Récolte
  'affirm', // Affirmation
  'demo', // Démonstration
  'commit', // Autorisation
  'reveal', // Révélation
] as const;

export type OnboardingStep = (typeof ONBOARDING_STEPS)[number];

/** A question must be answered before moving on. */
export function canLeaveStep(step: OnboardingStep, answers: Partial<OnboardingAnswers>): boolean {
  if (step === 'collect') return answers.focus !== undefined;
  if (step === 'affirm') return answers.obstacle !== undefined;
  if (step === 'commit') return answers.dailyGoal !== undefined;
  return true;
}

export function isComplete(answers: Partial<OnboardingAnswers>): answers is OnboardingAnswers {
  return ONBOARDING_STEPS.every((step) => canLeaveStep(step, answers));
}

/** Quests that train the chosen attribute the most come first. */
export function sortByFocus(habits: Habit[], focus: StatKey | undefined): Habit[] {
  if (!focus) return habits;
  return [...habits].sort((a, b) => (b.statGains[focus] ?? 0) - (a.statGains[focus] ?? 0));
}
