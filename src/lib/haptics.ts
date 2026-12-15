import * as Haptics from 'expo-haptics';

// Vibration is a bonus effect: devices and browsers without it must not trigger an error.
const ignoreUnsupported = () => {};

/** Strong "success" vibration, when a quest is completed. */
export function successHaptic() {
  Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(ignoreUnsupported);
}

/** Warning vibration, before a destructive action is confirmed. */
export function warningHaptic() {
  Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning).catch(ignoreUnsupported);
}

/** Light tap, when a stat bar has finished filling. */
export function tapHaptic() {
  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(ignoreUnsupported);
}
