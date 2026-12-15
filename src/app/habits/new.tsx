import { useState } from 'react';
import { StyleSheet } from 'react-native';
import { router } from 'expo-router';
import Animated, { FadeIn, SlideInLeft, SlideInRight } from 'react-native-reanimated';

import { HabitForm } from '@/components/habit-form';
import { PopScreen } from '@/components/pop-screen';
import { QuestTemplatePicker } from '@/components/quest-template-picker';
import { SignInRequired } from '@/components/sign-in-required';
import { StatusMessage } from '@/components/status-message';
import { useAuthContext } from '@/contexts/auth-context';
import { useCustomHabitsContext } from '@/contexts/custom-habits-context';
import type { HabitInput } from '@/models/habit';

/** Which step is shown: the template choice, or the form (blank = no initial value). */
type Step = { kind: 'pick'; back: boolean } | { kind: 'form'; initial?: HabitInput; key: number };

export default function NewHabitScreen() {
  return (
    <PopScreen>
      <NewHabit />
    </PopScreen>
  );
}

function NewHabit() {
  const { authState } = useAuthContext();
  const { createHabit } = useCustomHabitsContext();
  const [step, setStep] = useState<Step>({ kind: 'pick', back: false });

  if (authState.status === 'loading') return <StatusMessage type="loading" />;
  if (authState.status === 'guest') {
    return <SignInRequired message="You need an account to create your own quests." />;
  }

  const handleSubmit = async (input: HabitInput) => {
    const created = await createHabit(input);
    router.replace({ pathname: '/habits/[id]', params: { id: created.id } });
  };

  if (step.kind === 'pick') {
    return (
      <Animated.View
        style={styles.fill}
        // Coming back from the form: slides in from the left, like a "back" navigation
        entering={step.back ? SlideInLeft.springify().damping(20).stiffness(170) : FadeIn.duration(150)}
      >
        <QuestTemplatePicker
          onChoose={(input) => setStep({ kind: 'form', initial: input ?? undefined, key: Date.now() })}
        />
      </Animated.View>
    );
  }

  return (
    <Animated.View
      key={step.key}
      style={styles.fill}
      entering={SlideInRight.springify().damping(20).stiffness(170)}
    >
      <HabitForm
        title={step.initial ? 'FROM TEMPLATE' : 'NEW QUEST'}
        submitLabel="Create Quest"
        initialValue={step.initial}
        onBack={() => setStep({ kind: 'pick', back: true })}
        onSubmit={handleSubmit}
      />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1, backgroundColor: '#0A0A14' },
});
