import { XP_BY_DIFFICULTY, type HabitCategory, type HabitDifficulty } from './habit';
import type { StatGains, StatKey } from './stats';

/** What we know about a Wger exercise to compute its rewards. */
export type ExerciseTraits = {
  categoryId: number;
  primaryMuscles: number;
  secondaryMuscles: number;
  equipmentIds: number[];
};

export type QuestRewards = {
  category: HabitCategory;
  difficulty: HabitDifficulty;
  xpReward: number;
  statGains: StatGains;
};

// Wger exercise categories
const WGER = {
  arms: 8,
  legs: 9,
  abs: 10,
  chest: 11,
  back: 12,
  shoulders: 13,
  calves: 14,
  cardio: 15,
} as const;

// Wger equipment ids
const BODYWEIGHT = 7;
const GYM_MAT = 4;
const SWISS_BALL = 5;

/** How much each piece of equipment adds to the difficulty (heavy free weights are the hardest). */
const EQUIPMENT_LOAD: Record<number, number> = {
  1: 3, // Barbell
  6: 3, // Pull-up bar
  2: 2, // SZ-Bar
  3: 2, // Dumbbell
  10: 2, // Kettlebell
  12: 2, // Cable machine
  8: 1, // Bench
  9: 1, // Incline bench
  11: 1, // Resistance band
  [SWISS_BALL]: 1,
  [GYM_MAT]: 0,
  [BODYWEIGHT]: 0,
};

/** Base stat points per body part, before the difficulty multiplier. */
const STATS_BY_CATEGORY: Record<number, StatGains> = {
  [WGER.arms]: { strength: 2, endurance: 1 },
  [WGER.legs]: { strength: 2, agility: 1, endurance: 1 },
  [WGER.abs]: { strength: 1, endurance: 1, flexibility: 1 },
  [WGER.chest]: { strength: 3 },
  [WGER.back]: { strength: 2, flexibility: 1 },
  [WGER.shoulders]: { strength: 2, agility: 1 },
  [WGER.calves]: { agility: 2, endurance: 1 },
  [WGER.cardio]: { endurance: 3, agility: 1 },
};

const DIFFICULTY_MULTIPLIER: Record<HabitDifficulty, number> = { easy: 1, medium: 2, hard: 3 };

export function getCategory(categoryId: number): HabitCategory {
  return categoryId === WGER.cardio ? 'cardio' : 'strength';
}

/** Heavier equipment, more muscles involved and cardio make a quest harder. */
export function getDifficultyScore(t: ExerciseTraits): number {
  const load = Math.max(0, ...t.equipmentIds.map((id) => EQUIPMENT_LOAD[id] ?? 0));
  const cardioBonus = t.categoryId === WGER.cardio ? 1 : 0;
  return load + t.primaryMuscles + 0.5 * t.secondaryMuscles + cardioBonus;
}

export function getDifficulty(t: ExerciseTraits): HabitDifficulty {
  const score = getDifficultyScore(t);
  if (score < 2.5) return 'easy';
  if (score < 4.5) return 'medium';
  return 'hard';
}

/** Difficulty base XP + a bonus per muscle worked, rounded to 5. */
export function getXpReward(t: ExerciseTraits, difficulty: HabitDifficulty): number {
  const muscleBonus = 10 * t.primaryMuscles + 5 * t.secondaryMuscles;
  return Math.round((XP_BY_DIFFICULTY[difficulty] + muscleBonus) / 5) * 5;
}

export function getStatGains(t: ExerciseTraits, difficulty: HabitDifficulty): StatGains {
  const base: StatGains = { ...(STATS_BY_CATEGORY[t.categoryId] ?? { strength: 1 }) };
  // Bodyweight work trains agility, mat and ball work trains flexibility
  if (t.equipmentIds.length === 0 || t.equipmentIds.includes(BODYWEIGHT)) {
    base.agility = (base.agility ?? 0) + 1;
  }
  if (t.equipmentIds.includes(GYM_MAT) || t.equipmentIds.includes(SWISS_BALL)) {
    base.flexibility = (base.flexibility ?? 0) + 1;
  }

  const multiplier = DIFFICULTY_MULTIPLIER[difficulty];
  const gains: StatGains = {};
  for (const [key, value] of Object.entries(base) as [StatKey, number][]) {
    gains[key] = value * multiplier;
  }
  return gains;
}

export function computeQuestRewards(t: ExerciseTraits): QuestRewards {
  const difficulty = getDifficulty(t);
  return {
    category: getCategory(t.categoryId),
    difficulty,
    xpReward: getXpReward(t, difficulty),
    statGains: getStatGains(t, difficulty),
  };
}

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
