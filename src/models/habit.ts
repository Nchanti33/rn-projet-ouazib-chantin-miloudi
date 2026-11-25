import type { StatGains } from './stats';

export type HabitCategory =
  | 'strength'
  | 'cardio'
  | 'flexibility'
  | 'mindfulness'
  | 'learning'
  | 'lifestyle';

export type HabitDifficulty = 'easy' | 'medium' | 'hard';

export type Habit = {
  id: string;
  name: string;
  description: string;
  category: HabitCategory;
  difficulty: HabitDifficulty;
  xpReward: number;
  /** Stat points granted when the quest is completed. */
  statGains: StatGains;
  duration?: number;
};

export type HabitFilters = {
  search: string;
  category: HabitCategory | 'all';
};

export const XP_BY_DIFFICULTY: Record<HabitDifficulty, number> = {
  easy: 50,
  medium: 100,
  hard: 200,
};

export function matchesFilters(habit: Habit, filters: HabitFilters): boolean {
  const matchesSearch =
    filters.search === '' ||
    habit.name.toLowerCase().includes(filters.search.toLowerCase()) ||
    habit.description.toLowerCase().includes(filters.search.toLowerCase());
  const matchesCategory =
    filters.category === 'all' || habit.category === filters.category;
  return matchesSearch && matchesCategory;
}
