import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';
import { WEEKDAYS, type ReminderSettings } from '@/models/reminder';

// Local notifications: scheduled by the phone itself, no server needed.
// The web, which can't schedule them, uses notification-service.web.ts.

const CHANNEL_ID = 'reminders';

const CONTENT = {
  title: 'Your quests are waiting',
  body: 'Complete one today and make your hero stronger.',
};

// Also show the notification when the app is open
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

export const notificationsSupported = true;

/**
 * Android groups notifications in channels, which set their importance and vibration.
 * Expo Go (SDK 58) has a bug that makes this call fail: https://github.com/expo/expo/issues/53907
 * The reminder must still work, so we go on: without our channel, the module uses its default one.
 */
async function prepareChannel(): Promise<void> {
  if (Platform.OS !== 'android') return;
  try {
    await Notifications.setNotificationChannelAsync(CHANNEL_ID, {
      name: 'Quest reminders',
      // eslint-disable-next-line import/namespace -- compiled enum, exported at runtime
      importance: Notifications.AndroidImportance.HIGH,
      vibrationPattern: [0, 250, 150, 250],
    });
  } catch {
    console.log('Reminder channel unavailable, using the default one');
  }
}

export async function hasNotificationPermission(): Promise<boolean> {
  return (await Notifications.getPermissionsAsync()).granted;
}

/** Shows the system prompt if needed. Resolves to true when notifications are allowed. */
export async function requestNotificationPermission(): Promise<boolean> {
  await prepareChannel();
  if (await hasNotificationPermission()) return true;
  return (await Notifications.requestPermissionsAsync()).granted;
}

/** One weekly notification per chosen day. The fixed identifiers replace the previous ones. */
export async function applyReminder(settings: ReminderSettings): Promise<void> {
  await prepareChannel();
  for (const { value: weekday } of WEEKDAYS) {
    const identifier = `reminder-${weekday}`;
    await Notifications.cancelScheduledNotificationAsync(identifier);
    if (settings.enabled && settings.days.includes(weekday)) {
      await Notifications.scheduleNotificationAsync({
        identifier,
        content: CONTENT,
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.WEEKLY,
          channelId: CHANNEL_ID,
          weekday,
          hour: settings.hour,
          minute: settings.minute,
        },
      });
    }
  }
}

/** Sends the reminder in 5 seconds, so the user can see what it looks like. */
export async function sendTestNotification(): Promise<void> {
  await prepareChannel();
  await Notifications.scheduleNotificationAsync({
    content: CONTENT,
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
      channelId: CHANNEL_ID,
      seconds: 5,
    },
  });
}
