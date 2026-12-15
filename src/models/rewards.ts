import type { HabitCategory, HabitDifficulty } from './habit';
import type { StatGains, StatKey } from './stats';

const DIFFICULTY_MULTIPLIER: Record<HabitDifficulty, number> = { easy: 1, medium: 2, hard: 3 };

/** Base stat points of a user-created quest, by category (before the difficulty multiplier). */
const STATS_BY_HABIT_CATEGORY: Record<HabitCategory, StatGains> = {
  strength: { strength: 2 },
  cardio: { endurance: 2, agility: 1 },
  flexibility: { flexibility: 2 },
  mindfulness: { flexibility: 1, endurance: 1 },
  learning: { endurance: 1 },
  lifestyle: { endurance: 1, agility: 1 },
};

/** Stat points of a user-created quest: its category scaled by its difficulty. */
export function getCustomStatGains(category: HabitCategory, difficulty: HabitDifficulty): StatGains {
  const multiplier = DIFFICULTY_MULTIPLIER[difficulty];
  const gains: StatGains = {};
  for (const [key, value] of Object.entries(STATS_BY_HABIT_CATEGORY[category]) as [StatKey, number][]) {
    gains[key] = value * multiplier;
  }
  return gains;
}
