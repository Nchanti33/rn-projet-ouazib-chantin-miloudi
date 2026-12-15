import type { HabitCategory, HabitDifficulty, HabitInput } from './habit';

/** Shape of one exercise returned by the Wger API (`/exerciseinfo/`), only the fields we use. */
export type WgerTranslation = { language: number; name: string; description: string };
export type WgerRef = { id: number };
export type WgerExerciseInfo = {
  id: number;
  category: WgerRef;
  muscles?: WgerRef[];
  muscles_secondary?: WgerRef[];
  equipment?: WgerRef[];
  translations: WgerTranslation[];
};
export type WgerListResponse = { count: number; results: WgerExerciseInfo[] };

/** A ready-made quest built from a Wger exercise: it pre-fills the creation form. */
export type ExerciseTemplate = { id: string; input: HabitInput };

const ENGLISH = 2;
const WGER_CARDIO = 15;

/** How much each piece of Wger equipment adds to the difficulty (heavy free weights are the hardest). */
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
  5: 1, // Swiss ball
};

/** Same limits as the creation form. */
const MAX_NAME = 60;
const MAX_DESCRIPTION = 500;

export function stripHtml(html: string): string {
  return html.replace(/<[^>]*>/g, ' ').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();
}

function clip(text: string, max: number): string {
  return text.length <= max ? text : `${text.slice(0, max - 1).trimEnd()}…`;
}

export function getExerciseCategory(raw: WgerExerciseInfo): HabitCategory {
  return raw.category.id === WGER_CARDIO ? 'cardio' : 'strength';
}

/** Heavier equipment, more muscles worked and cardio make a quest harder. */
export function getExerciseDifficulty(raw: WgerExerciseInfo): HabitDifficulty {
  const load = Math.max(0, ...(raw.equipment ?? []).map((e) => EQUIPMENT_LOAD[e.id] ?? 0));
  const cardioBonus = raw.category.id === WGER_CARDIO ? 1 : 0;
  const score =
    load + (raw.muscles?.length ?? 0) + 0.5 * (raw.muscles_secondary?.length ?? 0) + cardioBonus;
  if (score < 2.5) return 'easy';
  if (score < 4.5) return 'medium';
  return 'hard';
}

/** Converts an API exercise into a template. Null when it has no English name. */
export function toExerciseTemplate(raw: WgerExerciseInfo): ExerciseTemplate | null {
  const en = raw.translations.find((t) => t.language === ENGLISH);
  const name = en?.name.trim();
  if (!en || !name) return null;
  const category = getExerciseCategory(raw);
  return {
    id: `wger-${raw.id}`,
    input: {
      name: clip(name, MAX_NAME),
      description: clip(stripHtml(en.description), MAX_DESCRIPTION),
      category,
      difficulty: getExerciseDifficulty(raw),
      duration: category === 'cardio' ? 20 : 15,
    },
  };
}
