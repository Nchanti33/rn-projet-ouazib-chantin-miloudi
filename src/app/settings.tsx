import { Linking, Pressable, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

import { StatusMessage } from '@/components/status-message';
import { TimeField } from '@/components/time-field';
import { useReminder } from '@/hooks/use-reminder';
import { goBack } from '@/lib/navigation';
import { WEEKDAYS, describeReminder, toggleDay } from '@/models/reminder';

export default function SettingsScreen() {
  const { supported, settings, loading, busy, blocked, error, update, sendTest } = useReminder();

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <ScrollView style={styles.inner} contentContainerStyle={styles.scroll}>
        <View style={styles.topBar}>
          <Pressable style={styles.backBtn} onPress={goBack} accessibilityLabel="Go back">
            <Ionicons name="arrow-back" size={20} color="#F1F1F1" />
          </Pressable>
          <Text style={styles.title} accessibilityRole="header">
            Settings
          </Text>
        </View>

        {!supported ? (
          <View style={styles.card}>
            <Text style={styles.label}>Quest reminder</Text>
            <Text style={styles.hint}>
              Reminders are available in the phone app. A website can not notify you once it is
              closed.
            </Text>
          </View>
        ) : loading ? (
          <StatusMessage type="loading" />
        ) : (
          <>
            <View style={styles.card}>
              <View style={styles.row}>
                <View style={styles.texts}>
                  <Text style={styles.label}>Quest reminder</Text>
                  <Text style={styles.hint}>
                    {settings.enabled ? describeReminder(settings) : 'Off'}
                  </Text>
                </View>
                <Switch
                  value={settings.enabled}
                  onValueChange={(enabled) => update({ enabled })}
                  disabled={busy}
                  trackColor={{ true: '#F39C12', false: '#3A3A4A' }}
                  thumbColor="#FFFFFF"
                  accessibilityLabel="Quest reminder"
                />
              </View>

              {settings.enabled && (
                <>
                  <View style={styles.separator} />
                  <TimeField
                    hour={settings.hour}
                    minute={settings.minute}
                    disabled={busy}
                    onChange={update}
                  />
                  <View style={styles.separator} />
                  <Text style={styles.label}>Days</Text>
                  <View style={styles.days}>
                    {WEEKDAYS.map((day) => {
                      const selected = settings.days.includes(day.value);
                      return (
                        <Pressable
                          key={day.value}
                          style={({ pressed }) => [
                            styles.day,
                            selected && styles.daySelected,
                            pressed && styles.pressed,
                          ]}
                          onPress={() => update({ days: toggleDay(settings.days, day.value) })}
                          disabled={busy}
                          accessibilityRole="checkbox"
                          accessibilityLabel={day.label}
                          accessibilityState={{ checked: selected }}
                        >
                          <Text style={[styles.dayText, selected && styles.dayTextSelected]}>
                            {day.short}
                          </Text>
                        </Pressable>
                      );
                    })}
                  </View>
                </>
              )}
            </View>

            {blocked && (
              <View style={[styles.card, styles.warning]}>
                <Text style={styles.label}>Notifications are blocked</Text>
                <Text style={styles.hint}>
                  Allow them in your phone settings, then turn the reminder on again.
                </Text>
                <Pressable style={styles.button} onPress={() => Linking.openSettings()}>
                  <Text style={styles.buttonText}>Open phone settings</Text>
                </Pressable>
              </View>
            )}
            {error && <Text style={styles.error}>{error}</Text>}

            <Pressable
              style={({ pressed }) => [styles.outlineButton, (pressed || busy) && styles.pressed]}
              onPress={sendTest}
              disabled={busy}
              accessibilityRole="button"
            >
              <Ionicons name="notifications-outline" size={18} color="#F39C12" />
              <Text style={styles.outlineText}>Send a test in 5 seconds</Text>
            </Pressable>
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, alignItems: 'center', backgroundColor: '#0A0A14' },
  inner: { flex: 1, width: '100%', maxWidth: 560 },
  scroll: { padding: 20, gap: 16 },
  topBar: { flexDirection: 'row', alignItems: 'center', gap: 14, marginBottom: 8 },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#161622',
  },
  title: { fontSize: 24, fontWeight: '900', color: '#F1F1F1' },
  card: {
    gap: 12,
    padding: 18,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
    backgroundColor: '#161622',
  },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  texts: { flex: 1, gap: 4 },
  label: { fontSize: 16, fontWeight: '700', color: '#F1F1F1' },
  hint: { fontSize: 14, color: '#A0A5BA', lineHeight: 20 },
  separator: { height: 1, backgroundColor: 'rgba(255,255,255,0.08)' },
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
  warning: { borderColor: 'rgba(231,76,60,0.5)' },
  button: {
    alignItems: 'center',
    paddingVertical: 13,
    borderRadius: 12,
    backgroundColor: '#F39C12',
  },
  buttonText: { fontSize: 15, fontWeight: '700', color: '#000' },
  outlineButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(243,156,18,0.5)',
  },
  outlineText: { fontSize: 15, fontWeight: '700', color: '#F39C12' },
  error: { fontSize: 14, color: '#E74C3C' },
  pressed: { opacity: 0.6 },
});
