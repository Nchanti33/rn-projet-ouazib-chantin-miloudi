import AsyncStorage from '@react-native-async-storage/async-storage';
import type { HabitCategory } from '@/models/habit';
import type { OnboardingAnswers } from '@/models/onboarding';
import type { StatGains } from '@/models/stats';

const KEY = 'questlog.onboarding';

/** Saved on the device: the onboarding comes before the user has an account. */
type StoredOnboarding = { answers: OnboardingAnswers | null };

/** Null when the onboarding was never finished on this device. */
export async function loadOnboarding(): Promise<StoredOnboarding | null> {
  const raw = await AsyncStorage.getItem(KEY);
  return raw ? (JSON.parse(raw) as StoredOnboarding) : null;
}

export async function saveOnboarding(answers: OnboardingAnswers | null): Promise<void> {
  const stored: StoredOnboarding = { answers };
  await AsyncStorage.setItem(KEY, JSON.stringify(stored));
}

const PRACTICE_KEY = 'questlog.onboarding.practice';

/**
 * The practice quest completed during the onboarding, waiting to be written to the journal.
 * Kept on the device because the user often has no account yet at that moment.
 */
export type PendingPractice = {
  habitName: string;
  habitCategory: HabitCategory;
  xpEarned: number;
  statGains: StatGains;
  completedAt: string;
};

export async function savePendingPractice(practice: PendingPractice): Promise<void> {
  await AsyncStorage.setItem(PRACTICE_KEY, JSON.stringify(practice));
}

export async function loadPendingPractice(): Promise<PendingPractice | null> {
  const raw = await AsyncStorage.getItem(PRACTICE_KEY);
  return raw ? (JSON.parse(raw) as PendingPractice) : null;
}

export async function clearPendingPractice(): Promise<void> {
  await AsyncStorage.removeItem(PRACTICE_KEY);
}
