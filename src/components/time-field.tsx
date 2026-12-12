import { useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import DateTimePicker, { DateTimePickerAndroid } from '@react-native-community/datetimepicker';
import { Ionicons } from '@expo/vector-icons';

import { formatReminderTime } from '@/models/reminder';

type Props = {
  hour: number;
  minute: number;
  disabled?: boolean;
  onChange: (time: { hour: number; minute: number }) => void;
};

/** Time with the system picker: a clock dialog on Android, a wheel under the field on iOS. */
export function TimeField({ hour, minute, disabled, onChange }: Props) {
  const [open, setOpen] = useState(false);
  // iOS sends a value at each turn of the wheel: keep it here until the user confirms
  const [draft, setDraft] = useState<Date | null>(null);

  const current = new Date();
  current.setHours(hour, minute, 0, 0);

  const confirm = (date: Date) => {
    setOpen(false);
    setDraft(null);
    onChange({ hour: date.getHours(), minute: date.getMinutes() });
  };

  const handlePress = () => {
    if (Platform.OS === 'android') {
      DateTimePickerAndroid.open({
        mode: 'time',
        value: current,
        is24Hour: true,
        onValueChange: (_event, date) => confirm(date),
      });
    } else {
      setDraft(null);
      setOpen(!open);
    }
  };

  return (
    <View>
      <Pressable
        style={({ pressed }) => [styles.row, (pressed || disabled) && styles.dimmed]}
        onPress={handlePress}
        disabled={disabled}
        accessibilityRole="button"
        accessibilityLabel={`Reminder time, ${formatReminderTime({ hour, minute })}`}
      >
        <Text style={styles.label}>Time</Text>
        <Text style={styles.time}>{formatReminderTime({ hour, minute })}</Text>
        <Ionicons name="create-outline" size={18} color="#F39C12" />
      </Pressable>

      {open && (
        <>
          <DateTimePicker
            mode="time"
            value={draft ?? current}
            display="spinner"
            themeVariant="dark"
            locale="en-GB" // 24-hour wheel, like the time shown above
            onValueChange={(_event, date) => setDraft(date)}
          />
          <Pressable style={styles.confirm} onPress={() => confirm(draft ?? current)}>
            <Text style={styles.confirmText}>Set time</Text>
          </Pressable>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 48 },
  label: { flex: 1, fontSize: 16, color: '#F1F1F1' },
  time: { fontSize: 24, fontWeight: '800', color: '#F39C12', fontVariant: ['tabular-nums'] },
  dimmed: { opacity: 0.6 },
  confirm: {
    alignItems: 'center',
    paddingVertical: 13,
    borderRadius: 12,
    backgroundColor: '#F39C12',
  },
  confirmText: { fontSize: 15, fontWeight: '700', color: '#000' },
});
