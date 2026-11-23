import type { HabitCategory } from './habit';

export type Favorite = {
  id: string;
  userId: string;
  habitId: string;
  habitName: string;
  habitCategory: HabitCategory;
  xpReward: number;
  note?: string;
  addedAt: string;
};
