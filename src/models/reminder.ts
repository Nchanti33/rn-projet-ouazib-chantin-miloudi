/** 1 = Sunday … 7 = Saturday, the numbering used by the phone's notifications. */
export type Weekday = 1 | 2 | 3 | 4 | 5 | 6 | 7;

export type ReminderSettings = {
  enabled: boolean;
  hour: number;
  minute: number;
  days: Weekday[];
};

/** Displayed from Monday to Sunday. */
export const WEEKDAYS: { value: Weekday; short: string; label: string }[] = [
  { value: 2, short: 'M', label: 'Monday' },
  { value: 3, short: 'T', label: 'Tuesday' },
  { value: 4, short: 'W', label: 'Wednesday' },
  { value: 5, short: 'T', label: 'Thursday' },
  { value: 6, short: 'F', label: 'Friday' },
  { value: 7, short: 'S', label: 'Saturday' },
  { value: 1, short: 'S', label: 'Sunday' },
];

export const DEFAULT_REMINDER: ReminderSettings = {
  enabled: false,
  hour: 18,
  minute: 0,
  days: WEEKDAYS.map((d) => d.value),
};

export function formatReminderTime({ hour, minute }: { hour: number; minute: number }): string {
  return `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;
}

/** Adds or removes a day. The last one can't be removed: a reminder needs at least one day. */
export function toggleDay(days: Weekday[], day: Weekday): Weekday[] {
  if (!days.includes(day)) return [...days, day];
  return days.length > 1 ? days.filter((d) => d !== day) : days;
}

/** Sentence that sums up the reminder, e.g. "Every day at 18:00". */
export function describeReminder(settings: ReminderSettings): string {
  const time = formatReminderTime(settings);
  if (settings.days.length === WEEKDAYS.length) return `Every day at ${time}`;
  const days = WEEKDAYS.filter((d) => settings.days.includes(d.value));
  return `${days.map((d) => d.label.slice(0, 3)).join(', ')} at ${time}`;
}
