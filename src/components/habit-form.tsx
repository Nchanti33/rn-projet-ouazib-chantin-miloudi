import { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

import { CATEGORY_META } from '@/data/habit-categories';
import { useCloseScreen } from '@/components/pop-screen';
import {
  XP_BY_DIFFICULTY,
  type HabitCategory,
  type HabitDifficulty,
  type HabitInput,
} from '@/models/habit';
import { getErrorMessage } from '@/lib/errors';

const CATEGORIES = Object.keys(CATEGORY_META) as HabitCategory[];
const DIFFICULTIES: HabitDifficulty[] = ['easy', 'medium', 'hard'];

type Props = {
  title: string;
  submitLabel: string;
  initialValue?: HabitInput;
  /** Shows a back arrow calling this instead of the close button (leaves the screen). */
  onBack?: () => void;
  /** Throws on failure: the error message is shown in the form. */
  onSubmit: (input: HabitInput) => Promise<void>;
};

export function HabitForm({ title, submitLabel, initialValue, onBack, onSubmit }: Props) {
  const close = useCloseScreen();
  const [name, setName] = useState(initialValue?.name ?? '');
  const [description, setDescription] = useState(initialValue?.description ?? '');
  const [category, setCategory] = useState<HabitCategory>(initialValue?.category ?? 'lifestyle');
  const [difficulty, setDifficulty] = useState<HabitDifficulty>(initialValue?.difficulty ?? 'medium');
  const [duration, setDuration] = useState(initialValue?.duration?.toString() ?? '');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async () => {
    if (name.trim().length < 3) {
      setError('The quest name must contain at least 3 characters.');
      return;
    }
    const parsedDuration = duration.trim() === '' ? undefined : Number(duration);
    if (parsedDuration !== undefined && (!Number.isInteger(parsedDuration) || parsedDuration <= 0)) {
      setError('The duration must be a positive number of minutes.');
      return;
    }

    setError(null);
    setSubmitting(true);
    try {
      await onSubmit({ name, description, category, difficulty, duration: parsedDuration });
    } catch (e) {
      setError(getErrorMessage(e, 'Could not save the quest'));
      setSubmitting(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.topBar}>
            <Pressable
              style={styles.iconBtn}
              onPress={onBack ?? close}
              accessibilityLabel={onBack ? 'Back' : 'Close'}
            >
              <Ionicons name={onBack ? 'arrow-back' : 'close'} size={20} color="#F1F1F1" />
            </Pressable>
            <Text style={styles.title}>{title}</Text>
            <View style={styles.iconBtnPlaceholder} />
          </View>

          {error && (
            <Pressable style={styles.errorBox} onPress={() => setError(null)}>
              <Ionicons name="warning-outline" size={16} color="#E74C3C" />
              <Text style={styles.errorText}>{error}</Text>
            </Pressable>
          )}

          <View style={styles.field}>
            <Text style={styles.label}>NAME</Text>
            <TextInput
              style={styles.input}
              value={name}
              onChangeText={setName}
              placeholder="e.g. Read 20 pages"
              placeholderTextColor="#4B5563"
              maxLength={60}
            />
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>DESCRIPTION</Text>
            <TextInput
              style={[styles.input, styles.multiline]}
              value={description}
              onChangeText={setDescription}
              placeholder="What does this quest involve?"
              placeholderTextColor="#4B5563"
              multiline
              maxLength={500}
            />
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>CATEGORY</Text>
            <View style={styles.chips}>
              {CATEGORIES.map((c) => {
                const meta = CATEGORY_META[c];
                const selected = c === category;
                return (
                  <Pressable
                    key={c}
                    onPress={() => setCategory(c)}
                    style={[
                      styles.chip,
                      selected && { backgroundColor: meta.bgColor, borderColor: meta.color },
                    ]}
                  >
                    <Text style={[styles.chipText, selected && { color: meta.color }]}>
                      {meta.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>DIFFICULTY</Text>
            <View style={styles.chips}>
              {DIFFICULTIES.map((d) => {
                const selected = d === difficulty;
                return (
                  <Pressable
                    key={d}
                    onPress={() => setDifficulty(d)}
                    style={[styles.chip, styles.diffChip, selected && styles.chipSelected]}
                  >
                    <Text style={[styles.chipText, selected && styles.chipTextSelected]}>
                      {d.toUpperCase()}
                    </Text>
                    <Text style={[styles.chipXp, selected && styles.chipTextSelected]}>
                      +{XP_BY_DIFFICULTY[d]} XP
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>DURATION (MIN, OPTIONAL)</Text>
            <TextInput
              style={styles.input}
              value={duration}
              onChangeText={(t) => setDuration(t.replace(/[^0-9]/g, ''))}
              placeholder="e.g. 15"
              placeholderTextColor="#4B5563"
              keyboardType="number-pad"
              maxLength={4}
            />
          </View>

          <Pressable
            style={[styles.submitBtn, submitting && styles.submitBtnDisabled]}
            onPress={handleSubmit}
            disabled={submitting}
          >
            <Ionicons name="checkmark-circle" size={20} color="#000" />
            <Text style={styles.submitBtnText}>{submitting ? 'Saving…' : submitLabel}</Text>
          </Pressable>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#0A0A14' },
  flex: { flex: 1 },
  scroll: { padding: 20, gap: 20, paddingBottom: 48, width: '100%', maxWidth: 800, alignSelf: 'center' },
  topBar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  iconBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#161622',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
  },
  iconBtnPlaceholder: { width: 40 },
  title: { fontSize: 18, fontWeight: '900', color: '#F1F1F1', letterSpacing: 1.5 },
  errorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: 'rgba(231,76,60,0.1)',
    borderWidth: 1,
    borderColor: 'rgba(231,76,60,0.3)',
    borderRadius: 10,
    padding: 12,
  },
  errorText: { flex: 1, fontSize: 13, color: '#E74C3C' },
  field: { gap: 8 },
  label: { fontSize: 10, fontWeight: '800', color: '#4B5563', letterSpacing: 1.5 },
  input: {
    backgroundColor: '#161622',
    borderRadius: 11,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
    paddingHorizontal: 14,
    paddingVertical: 14,
    fontSize: 15,
    color: '#F1F1F1',
  },
  multiline: { minHeight: 100, textAlignVertical: 'top' },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
    backgroundColor: '#161622',
  },
  diffChip: { flex: 1, alignItems: 'center', borderRadius: 12, gap: 2 },
  chipSelected: { backgroundColor: 'rgba(243,156,18,0.15)', borderColor: '#F39C12' },
  chipText: { fontSize: 12, fontWeight: '700', color: '#8A8FA8' },
  chipTextSelected: { color: '#F39C12' },
  chipXp: { fontSize: 11, color: '#4B5563' },
  submitBtn: {
    backgroundColor: '#F39C12',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    paddingVertical: 16,
    borderRadius: 14,
    marginTop: 8,
  },
  submitBtnDisabled: { opacity: 0.6 },
  submitBtnText: { fontSize: 16, fontWeight: '800', color: '#000' },
});
