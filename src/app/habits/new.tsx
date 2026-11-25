import { router } from 'expo-router';

import { HabitForm } from '@/components/habit-form';
import { SignInRequired } from '@/components/sign-in-required';
import { StatusMessage } from '@/components/status-message';
import { useAuthContext } from '@/contexts/auth-context';
import { useCustomHabitsContext } from '@/contexts/custom-habits-context';
import type { HabitInput } from '@/models/habit';

export default function NewHabitScreen() {
  const { authState } = useAuthContext();
  const { createHabit } = useCustomHabitsContext();

  if (authState.status === 'loading') return <StatusMessage type="loading" />;
  if (authState.status === 'guest') {
    return <SignInRequired message="You need an account to create your own quests." />;
  }

  const handleSubmit = async (input: HabitInput) => {
    const created = await createHabit(input);
    router.replace({ pathname: '/habits/[id]', params: { id: created.id } });
  };

  return <HabitForm title="NEW QUEST" submitLabel="Create Quest" onSubmit={handleSubmit} />;
}
