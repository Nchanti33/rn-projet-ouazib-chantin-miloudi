import { Pressable, StyleSheet, Text, View } from 'react-native';

import { TimeField } from '@/components/time-field';
import { WEEKDAYS, toggleDay, type ReminderSettings } from '@/models/reminder';

type Props = {
  settings: ReminderSettings;
  disabled?: boolean;
  onChange: (change: Partial<ReminderSettings>) => void;
};

/** When the reminder rings: its time, then the days of the week. Used in Settings and the onboarding. */
export function ReminderSchedule({ settings, disabled, onChange }: Props) {
  return (
    <View style={styles.container}>
      <TimeField hour={settings.hour} minute={settings.minute} disabled={disabled} onChange={onChange} />
      <View style={styles.separator} />
      <Text style={styles.label}>Days</Text>
      <View style={styles.days}>
        {WEEKDAYS.map((day) => {
          const selected = settings.days.includes(day.value);
          return (
            <Pressable
              key={day.value}
              style={({ pressed }) => [styles.day, selected && styles.daySelected, pressed && styles.pressed]}
              onPress={() => onChange({ days: toggleDay(settings.days, day.value) })}
              disabled={disabled}
              accessibilityRole="checkbox"
              accessibilityLabel={day.label}
              accessibilityState={{ checked: selected }}
            >
              <Text style={[styles.dayText, selected && styles.dayTextSelected]}>{day.short}</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: 12 },
  separator: { height: 1, backgroundColor: 'rgba(255,255,255,0.08)' },
  label: { fontSize: 16, fontWeight: '700', color: '#F1F1F1' },
  days: { flexDirection: 'row', justifyContent: 'space-between', gap: 6 },
  day: {
    flex: 1,
    maxWidth: 44,
    aspectRatio: 1,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.07)',
  },
  daySelected: { backgroundColor: '#F39C12' },
  dayText: { fontSize: 14, fontWeight: '700', color: '#A0A5BA' },
  dayTextSelected: { color: '#000' },
  pressed: { opacity: 0.7 },
});
