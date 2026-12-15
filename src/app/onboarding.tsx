import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

import { Confetti } from '@/components/confetti';
import {
  AffirmStep,
  CollectStep,
  CommitStep,
  DemoStep,
  RevealStep,
} from '@/components/onboarding/steps';
import { useAuthContext } from '@/contexts/auth-context';
import { useCompletionsContext } from '@/contexts/completions-context';
import { buildPracticeQuest } from '@/data/onboarding';
import { savePendingPractice } from '@/services/onboarding-service';
import { useOnboardingContext } from '@/contexts/onboarding-context';
import { useOnboardingFlow } from '@/hooks/use-onboarding-flow';
import { useReminder } from '@/hooks/use-reminder';
import { ONBOARDING_STEPS, isComplete } from '@/models/onboarding';
import { describeReminder } from '@/models/reminder';

export default function OnboardingScreen() {
  const { authState } = useAuthContext();
  const { finish } = useOnboardingContext();
  const { refresh: refreshJournal } = useCompletionsContext();
  const { step, index, answers, demoDone, canContinue, answer, next, back } = useOnboardingFlow();

  const { supported, settings, busy, blocked, update } = useReminder();
  const reminder = supported
    ? {
        label: describeReminder(settings),
        enabled: settings.enabled,
        blocked,
        settings,
        busy,
        onToggle: () => {
          if (!busy) update({ enabled: !settings.enabled });
        },
        onChange: update,
      }
    : null;

  const isLast = step === 'reveal';
  const needsAccount = isLast && authState.status !== 'authenticated';

  const leave = (createAccount: boolean) => {
    finish(isLast && isComplete(answers) ? answers : undefined);
    // The practice quest counts: it goes to the journal now, or once an account exists
    if (demoDone && answers.focus) {
      savePendingPractice(buildPracticeQuest(answers.focus))
        .then(refreshJournal)
        .catch(() => {});
    }
    router.dismissTo('/');
    if (createAccount) router.push('/auth/register');
  };

  let buttonLabel = 'Continue';
  if (needsAccount) buttonLabel = 'Create my hero';
  else if (isLast) buttonLabel = 'See my quests';
  else if (step === 'demo' && !demoDone) buttonLabel = 'Complete the quest';

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <View style={styles.inner}>
        <View style={styles.topBar}>
          {index > 0 ? (
            <Pressable style={styles.topBtn} onPress={back} accessibilityLabel="Previous step">
              <Ionicons name="chevron-back" size={22} color="#A0A5BA" />
            </Pressable>
          ) : (
            <View style={styles.topBtn} />
          )}
          <View
            style={styles.progress}
            accessibilityLabel={`Step ${index + 1} of ${ONBOARDING_STEPS.length}`}
          >
            {ONBOARDING_STEPS.map((s, i) => (
              <View key={s} style={[styles.segment, i <= index && styles.segmentDone]} />
            ))}
          </View>
          {isLast ? (
            <View style={styles.topBtn} />
          ) : (
            <Pressable
              style={styles.topBtn}
              onPress={() => leave(false)}
              accessibilityRole="button"
            >
              <Text style={styles.skip}>Skip</Text>
            </Pressable>
          )}
        </View>

        {/* The key resets the scroll position at each step */}
        <ScrollView
          key={step}
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
        >
          {step === 'collect' && <CollectStep answers={answers} onAnswer={answer} />}
          {step === 'affirm' && <AffirmStep answers={answers} onAnswer={answer} />}
          {step === 'demo' && answers.focus && <DemoStep focus={answers.focus} done={demoDone} />}
          {step === 'commit' && (
            <CommitStep answers={answers} onAnswer={answer} reminder={reminder} />
          )}
          {step === 'reveal' && isComplete(answers) && <RevealStep answers={answers} />}
        </ScrollView>

        <View style={styles.footer}>
          <Pressable
            style={({ pressed }) => [
              styles.button,
              pressed && styles.pressed,
              !canContinue && styles.disabled,
            ]}
            onPress={isLast ? () => leave(needsAccount) : next}
            disabled={!canContinue}
            accessibilityRole="button"
          >
            <Text style={styles.buttonText}>{buttonLabel}</Text>
          </Pressable>
          {needsAccount && (
            <Pressable
              style={styles.secondary}
              onPress={() => leave(false)}
              accessibilityRole="button"
            >
              <Text style={styles.secondaryText}>Explore without an account</Text>
            </Pressable>
          )}
        </View>
      </View>

      {((step === 'demo' && demoDone) || isLast) && <Confetti key={step} />}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, alignItems: 'center', backgroundColor: '#0A0A14' },
  inner: { flex: 1, width: '100%', maxWidth: 520 },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 12,
    paddingTop: 8,
  },
  topBtn: { width: 48, height: 44, alignItems: 'center', justifyContent: 'center' },
  skip: { fontSize: 14, fontWeight: '600', color: '#A0A5BA' },
  progress: { flex: 1, flexDirection: 'row', gap: 6 },
  segment: { flex: 1, height: 4, borderRadius: 2, backgroundColor: 'rgba(255,255,255,0.12)' },
  segmentDone: { backgroundColor: '#F39C12' },
  content: { flexGrow: 1, justifyContent: 'center', padding: 24 },
  footer: { paddingHorizontal: 24, paddingBottom: 20, paddingTop: 8, gap: 4 },
  button: {
    alignItems: 'center',
    paddingVertical: 17,
    borderRadius: 16,
    backgroundColor: '#F39C12',
  },
  buttonText: { fontSize: 17, fontWeight: '800', color: '#000' },
  pressed: { opacity: 0.8 },
  disabled: { opacity: 0.35 },
  secondary: { alignItems: 'center', paddingVertical: 14 },
  secondaryText: { fontSize: 15, fontWeight: '600', color: '#A0A5BA' },
});
