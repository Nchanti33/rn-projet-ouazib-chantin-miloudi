import type { HabitCategory, HabitDifficulty } from './habit';
import type { StatGains, StatKey } from './stats';

/** The one stat each category trains (lifestyle quests only give XP). */
export const STAT_BY_CATEGORY: Record<HabitCategory, StatKey | null> = {
  strength: 'strength',
  cardio: 'stamina',
  flexibility: 'flexibility',
  mindfulness: 'mind',
  learning: 'intelligence',
  lifestyle: null,
};

/** Stat points by quest size: small +1, medium +2, large +3. */
export const STAT_POINTS_BY_DIFFICULTY: Record<HabitDifficulty, number> = { easy: 1, medium: 2, hard: 3 };

/** Stat points of a user-created quest: its category's stat, scaled by its difficulty. */
export function getCustomStatGains(category: HabitCategory, difficulty: HabitDifficulty): StatGains {
  const stat = STAT_BY_CATEGORY[category];
  return stat ? { [stat]: STAT_POINTS_BY_DIFFICULTY[difficulty] } : {};
}
