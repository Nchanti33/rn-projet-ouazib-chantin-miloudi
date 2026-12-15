import { useCallback, useState } from 'react';
import { useFocusEffect } from 'expo-router';
import {
  applyReminder,
  hasNotificationPermission,
  notificationsSupported,
  requestNotificationPermission,
  sendTestNotification,
} from '@/services/notification-service';
import { loadReminder, saveReminder } from '@/services/reminder-service';
import { DEFAULT_REMINDER, type ReminderSettings } from '@/models/reminder';
import { getErrorMessage } from '@/lib/errors';

/** Controller of the quest reminder: settings, permission and scheduling. */
export function useReminder() {
  const [settings, setSettings] = useState<ReminderSettings>(DEFAULT_REMINDER);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  /** True when the phone refuses notifications although the user wants the reminder. */
  const [blocked, setBlocked] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // On focus: the reminder may have been changed during the onboarding
  useFocusEffect(
    useCallback(() => {
      let cancelled = false;
      Promise.all([loadReminder(), hasNotificationPermission()])
        .then(([stored, granted]) => {
          if (cancelled) return;
          setSettings(stored);
          setBlocked(stored.enabled && !granted && notificationsSupported);
        })
        .catch(() => {
          if (!cancelled) setError('Could not load your reminder.');
        })
        .finally(() => {
          if (!cancelled) setLoading(false);
        });
      return () => {
        cancelled = true;
      };
    }, [])
  );

  const run = async (action: () => Promise<void>) => {
    setBusy(true);
    setError(null);
    try {
      await action();
    } catch (e) {
      setError(getErrorMessage(e, 'Could not update your reminder'));
    }
    setBusy(false);
  };

  /** Asks for the permission when the reminder is on, then schedules and saves the change. */
  const update = (change: Partial<ReminderSettings>) =>
    run(async () => {
      const next = { ...settings, ...change };
      if (next.enabled) {
        const granted = await requestNotificationPermission();
        setBlocked(!granted);
        if (!granted) return;
      }
      await applyReminder(next);
      await saveReminder(next);
      setSettings(next);
      if (!next.enabled) setBlocked(false);
    });

  const sendTest = () =>
    run(async () => {
      const granted = await requestNotificationPermission();
      setBlocked(!granted);
      if (granted) await sendTestNotification();
    });

  return {
    supported: notificationsSupported,
    settings,
    loading,
    busy,
    blocked,
    error,
    update,
    sendTest,
  };
}
