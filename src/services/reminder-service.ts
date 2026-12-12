import AsyncStorage from '@react-native-async-storage/async-storage';
import { DEFAULT_REMINDER, type ReminderSettings } from '@/models/reminder';

const KEY = 'questlog.reminder';

/** Saved on the device: each phone schedules its own notifications. */
export async function loadReminder(): Promise<ReminderSettings> {
  const raw = await AsyncStorage.getItem(KEY);
  return raw ? { ...DEFAULT_REMINDER, ...(JSON.parse(raw) as ReminderSettings) } : DEFAULT_REMINDER;
}

export async function saveReminder(settings: ReminderSettings): Promise<void> {
  await AsyncStorage.setItem(KEY, JSON.stringify(settings));
}
