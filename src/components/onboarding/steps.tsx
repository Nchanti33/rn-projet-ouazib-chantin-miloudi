import { useState, type ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { ChoiceCard } from '@/components/onboarding/choice-card';
import { ReminderSchedule } from '@/components/reminder-schedule';
import { Reveal } from '@/components/onboarding/reveal';
import { StatFillRow } from '@/components/stat-fill-row';
import { StatProgressChart } from '@/components/stat-progress-chart';
import {
  DAILY_GOALS,
  FOCUS_CHOICES,
  OBSTACLES,
  PRACTICE_POINTS as DEMO_POINTS,
  PRACTICE_XP as DEMO_XP,
  buildDemoCompletions,
} from '@/data/onboarding';
import { useCountUp } from '@/hooks/use-count-up';
import type { Obstacle, OnboardingAnswers } from '@/models/onboarding';
import type { ReminderSettings } from '@/models/reminder';
import { STAT_KEYS, STAT_META, type StatKey } from '@/models/stats';

type QuestionProps = {
  answers: Partial<OnboardingAnswers>;
  onAnswer: (change: Partial<OnboardingAnswers>) => void;
};

type LayoutProps = { title: string; text: string; children: ReactNode };

function StepLayout({ title, text, children }: LayoutProps) {
  return (
    <View style={styles.step}>
      <Reveal style={styles.heading}>
        <Text style={styles.title} accessibilityRole="header">
          {title}
        </Text>
        <Text style={styles.text}>{text}</Text>
      </Reveal>
      {children}
    </View>
  );
}

/** R — Récolte: what does the user want? */
export function CollectStep({ answers, onAnswer }: QuestionProps) {
  return (
    <StepLayout
      title="What do you want to improve first?"
      text="Your hero will grow with you. Pick what matters most right now."
    >
      {STAT_KEYS.map((key, i) => (
        <Reveal key={key} delay={120 + i * 70}>
          <ChoiceCard
            label={FOCUS_CHOICES[key].goal}
            hint={STAT_META[key].label}
            icon={STAT_META[key].icon}
            color={STAT_META[key].color}
            selected={answers.focus === key}
            onPress={() => onAnswer({ focus: key })}
          />
        </Reveal>
      ))}
    </StepLayout>
  );
}

/** A — Affirmation: name the problem and show that we understand it. */
export function AffirmStep({ answers, onAnswer }: QuestionProps) {
  const chosen = answers.obstacle && OBSTACLES[answers.obstacle];
  return (
    <StepLayout title="What usually stops you?" text="Be honest, every hero has a weak spot.">
      {(Object.keys(OBSTACLES) as Obstacle[]).map((key, i) => (
        <Reveal key={key} delay={120 + i * 70}>
          <ChoiceCard
            label={OBSTACLES[key].label}
            selected={answers.obstacle === key}
            onPress={() => onAnswer({ obstacle: key })}
          />
        </Reveal>
      ))}
      {chosen && (
        <Reveal key={answers.obstacle} style={styles.empathy}>
          <Text style={styles.empathyText}>{chosen.empathy}</Text>
          <Text style={styles.answerText}>{chosen.answer}</Text>
        </Reveal>
      )}
    </StepLayout>
  );
}

/** D — Démonstration: the user completes a practice quest and sees the reward. */
export function DemoStep({ focus, done }: { focus: StatKey; done: boolean }) {
  return (
    <StepLayout
      title={done ? "That's how it feels" : 'Try your first quest'}
      text={
        done
          ? 'Each completed quest makes your hero stronger.'
          : 'In real life you would do it first. This one is just for practice.'
      }
    >
      <Reveal delay={120} style={styles.card}>
        <View style={styles.questRow}>
          <Ionicons name={STAT_META[focus].icon} size={24} color={STAT_META[focus].color} />
          <Text style={styles.questName}>{FOCUS_CHOICES[focus].demoQuest}</Text>
          {done && <Ionicons name="checkmark-circle" size={24} color="#2ECC71" />}
        </View>
        {done ? (
          <DemoReward focus={focus} />
        ) : (
          <Text style={styles.text}>
            Reward: +{DEMO_XP} XP and +{DEMO_POINTS} {STAT_META[focus].label}
          </Text>
        )}
      </Reveal>
      {done && <ProgressPreview focus={focus} />}
    </StepLayout>
  );
}

/** What the journal chart will look like after a week of quests, ending with today's one. */
function ProgressPreview({ focus }: { focus: StatKey }) {
  // Built once: the chart must not redraw at every render of the step
  const [completions] = useState(() => buildDemoCompletions(focus, DEMO_POINTS));
  return (
    <Reveal delay={700} style={styles.preview}>
      <Text style={styles.previewTitle}>Keep going and watch your {STAT_META[focus].label} climb</Text>
      <Text style={styles.previewHint}>A preview of your journal after one week. Tap the points.</Text>
      <StatProgressChart completions={completions} initialFocus={focus} periods={['day']} />
    </Reveal>
  );
}

function DemoReward({ focus }: { focus: StatKey }) {
  const xp = useCountUp(0, DEMO_XP, 800);
  return (
    <View style={styles.reward}>
      <Text style={styles.xp}>+{xp} XP</Text>
      <StatFillRow statKey={focus} from={0} to={DEMO_POINTS} scale={3} delay={200} />
    </View>
  );
}

type CommitProps = QuestionProps & {
  /** Null where reminders don't exist (web). */
  reminder: {
    label: string;
    enabled: boolean;
    blocked: boolean;
    settings: ReminderSettings;
    busy: boolean;
    onToggle: () => void;
    onChange: (change: Partial<ReminderSettings>) => void;
  } | null;
};

/** A — Autorisation: the user commits to a pace, then may allow a daily reminder. */
export function CommitStep({ answers, onAnswer, reminder }: CommitProps) {
  return (
    <StepLayout
      title="Choose your pace"
      text="Small and regular beats big and rare. Your profile will show your daily goal."
    >
      {DAILY_GOALS.map((goal, i) => (
        <Reveal key={goal.value} delay={120 + i * 70}>
          <ChoiceCard
            label={goal.label}
            hint={goal.hint}
            selected={answers.dailyGoal === goal.value}
            onPress={() => onAnswer({ dailyGoal: goal.value })}
          />
        </Reveal>
      ))}
      {reminder && (
        <Reveal delay={400} style={styles.reminder}>
          <ChoiceCard
            label="Remind me"
            hint={reminder.label}
            icon="notifications"
            role="checkbox"
            selected={reminder.enabled}
            onPress={reminder.onToggle}
          />
          {reminder.enabled && !reminder.blocked && (
            <View style={styles.schedule}>
              <ReminderSchedule
                settings={reminder.settings}
                disabled={reminder.busy}
                onChange={reminder.onChange}
              />
            </View>
          )}
          <Text style={styles.reminderHint}>
            {reminder.blocked
              ? 'Notifications are blocked on this phone. You can allow them later in Settings.'
              : 'Optional. You can change it anytime in Settings.'}
          </Text>
        </Reveal>
      )}
    </StepLayout>
  );
}

/** R — Révélation: the hero built from the answers. */
export function RevealStep({ answers }: { answers: OnboardingAnswers }) {
  const hero = FOCUS_CHOICES[answers.focus];
  const meta = STAT_META[answers.focus];
  const goal = DAILY_GOALS.find((g) => g.value === answers.dailyGoal);
  return (
    <View style={[styles.step, styles.centered]}>
      <Reveal
        style={[styles.emblem, { backgroundColor: `${meta.color}26`, borderColor: meta.color }]}
      >
        <Ionicons name={meta.icon} size={56} color={meta.color} />
      </Reveal>
      <Reveal delay={200} style={styles.centered}>
        <Text style={styles.text}>You are a</Text>
        <Text style={[styles.heroClass, { color: meta.color }]}>{hero.heroClass}</Text>
        <Text style={[styles.text, styles.centeredText]}>{hero.heroText}</Text>
      </Reveal>
      <Reveal delay={400} style={[styles.card, styles.plan]}>
        <PlanLine text={`${meta.label} quests come first in your list`} />
        <PlanLine text={`Your goal: ${goal?.label ?? ''}`} />
        <PlanLine text="XP and attributes for every quest" />
      </Reveal>
    </View>
  );
}

function PlanLine({ text }: { text: string }) {
  return (
    <View style={styles.planLine}>
      <Ionicons name="checkmark-circle" size={20} color="#2ECC71" />
      <Text style={styles.planText}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  step: { gap: 12 },
  heading: { gap: 8, marginBottom: 12 },
  title: { fontSize: 28, fontWeight: '900', color: '#F1F1F1', lineHeight: 34 },
  text: { fontSize: 15, color: '#A0A5BA', lineHeight: 22 },
  empathy: {
    gap: 8,
    marginTop: 8,
    padding: 18,
    borderRadius: 16,
    backgroundColor: 'rgba(243,156,18,0.1)',
  },
  empathyText: { fontSize: 15, color: '#F1F1F1', lineHeight: 22 },
  answerText: { fontSize: 15, fontWeight: '700', color: '#F39C12', lineHeight: 22 },
  card: {
    gap: 16,
    padding: 20,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
    backgroundColor: '#161622',
  },
  questRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  questName: { flex: 1, fontSize: 18, fontWeight: '800', color: '#F1F1F1' },
  reward: { gap: 16 },
  preview: { marginTop: 12, gap: 4 },
  previewTitle: { fontSize: 17, fontWeight: '800', color: '#F1F1F1' },
  previewHint: { fontSize: 13, color: '#A0A5BA' },
  xp: {
    fontSize: 40,
    fontWeight: '900',
    color: '#F39C12',
    textAlign: 'center',
    fontVariant: ['tabular-nums'],
  },
  reminder: { gap: 8, marginTop: 12 },
  reminderHint: { fontSize: 13, color: '#A0A5BA', lineHeight: 18 },
  schedule: {
    padding: 16,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
    backgroundColor: '#161622',
  },
  centered: { alignItems: 'center' },
  centeredText: { textAlign: 'center' },
  emblem: {
    width: 120,
    height: 120,
    borderRadius: 60,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  heroClass: { fontSize: 40, fontWeight: '900', marginBottom: 6 },
  plan: { width: '100%', marginTop: 16 },
  planLine: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  planText: { flex: 1, fontSize: 15, color: '#F1F1F1' },
});
