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
  /** Uid of the user who created the quest (stored in Firestore). */
  ownerId?: string;
};

/** Data the user fills in when creating / editing their own habit. */
export type HabitInput = {
  name: string;
  description: string;
  category: HabitCategory;
  difficulty: HabitDifficulty;
  duration?: number;
};

export type HabitFilters = {
  search: string;
  category: HabitCategory | 'all';
  favoritesOnly: boolean;
};

export const XP_BY_DIFFICULTY: Record<HabitDifficulty, number> = {
  easy: 50,
  medium: 100,
  hard: 200,
};

/** `favoriteIds`: ids of the habits the user saved. */
export function matchesFilters(
  habit: Habit,
  filters: HabitFilters,
  favoriteIds: Set<string>
): boolean {
  const matchesSearch =
    filters.search === '' ||
    habit.name.toLowerCase().includes(filters.search.toLowerCase()) ||
    habit.description.toLowerCase().includes(filters.search.toLowerCase());
  const matchesCategory =
    filters.category === 'all' || habit.category === filters.category;
  const matchesFavorites = !filters.favoritesOnly || favoriteIds.has(habit.id);
  return matchesSearch && matchesCategory && matchesFavorites;
}
