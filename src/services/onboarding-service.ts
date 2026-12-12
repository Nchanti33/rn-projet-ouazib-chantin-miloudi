import AsyncStorage from '@react-native-async-storage/async-storage';
import type { OnboardingAnswers } from '@/models/onboarding';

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
