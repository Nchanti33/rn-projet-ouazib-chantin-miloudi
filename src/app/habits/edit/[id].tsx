import { useLocalSearchParams } from 'expo-router';

import { HabitForm } from '@/components/habit-form';
import { SignInRequired } from '@/components/sign-in-required';
import { StatusMessage } from '@/components/status-message';
import { useAuthContext } from '@/contexts/auth-context';
import { useCustomHabitsContext } from '@/contexts/custom-habits-context';
import { goBack } from '@/lib/navigation';
import type { HabitInput } from '@/models/habit';

export default function EditHabitScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { authState } = useAuthContext();
  const { state, habits, updateHabit } = useCustomHabitsContext();

  if (authState.status === 'loading') return <StatusMessage type="loading" />;
  if (authState.status === 'guest') {
    return <SignInRequired message="You need to be signed in to edit your quests." />;
  }
  if (state.status === 'loading') return <StatusMessage type="loading" />;

  // Only the habits of the signed-in user are in the context: this also guards ownership
  const habit = habits.find((h) => h.id === id);
  if (!habit) return <StatusMessage type="empty" />;

  const handleSubmit = async (input: HabitInput) => {
    await updateHabit(habit.id, input);
    goBack();
  };

  return (
    <HabitForm
      title="EDIT QUEST"
      submitLabel="Save Changes"
      initialValue={{
        name: habit.name,
        description: habit.description,
        category: habit.category,
        difficulty: habit.difficulty,
        duration: habit.duration,
      }}
      onSubmit={handleSubmit}
    />
  );
}
