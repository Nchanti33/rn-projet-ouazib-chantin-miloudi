import type { ReminderSettings } from '@/models/reminder';

// A website can't schedule a notification while it is closed: reminders are phone only.
export const notificationsSupported = false;

export async function hasNotificationPermission(): Promise<boolean> {
  return false;
}

export async function requestNotificationPermission(): Promise<boolean> {
  return false;
}

export async function applyReminder(_settings: ReminderSettings): Promise<void> {}

export async function sendTestNotification(): Promise<void> {}
