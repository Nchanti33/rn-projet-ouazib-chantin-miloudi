import type { Habit } from '@/models/habit';
import { computeQuestRewards } from '@/models/rewards';

const BASE_URL = 'https://wger.de/api/v2';

type WgerTranslation = {
  language: number;
  name: string;
  description: string;
};

type WgerRef = { id: number };

type WgerExerciseInfo = {
  id: number;
  category: WgerRef;
  muscles?: WgerRef[];
  muscles_secondary?: WgerRef[];
  equipment?: WgerRef[];
  translations: WgerTranslation[];
};

type WgerListResponse = {
  count: number;
  results: WgerExerciseInfo[];
};

function stripHtml(html: string): string {
  return html.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
}

function toHabit(raw: WgerExerciseInfo): Habit | null {
  const en = raw.translations.find((t) => t.language === 2);
  if (!en?.name) return null;

  // XP, difficulty and stat gains depend on the exercise itself
  const rewards = computeQuestRewards({
    categoryId: raw.category.id,
    primaryMuscles: raw.muscles?.length ?? 0,
    secondaryMuscles: raw.muscles_secondary?.length ?? 0,
    equipmentIds: (raw.equipment ?? []).map((e) => e.id),
  });

  return {
    id: String(raw.id),
    name: en.name,
    description: stripHtml(en.description),
    ...rewards,
    duration: rewards.category === 'cardio' ? 20 : 30,
  };
}

export async function fetchHabits(): Promise<Habit[]> {
  const res = await fetch(`${BASE_URL}/exerciseinfo/?format=json&language=2&limit=40`);
  if (!res.ok) throw new Error(`Failed to load habits (${res.status})`);

  const data: WgerListResponse = await res.json();
  return data.results.map(toHabit).filter((h): h is Habit => h !== null);
}

export async function fetchHabit(id: string): Promise<Habit | undefined> {
  const res = await fetch(`${BASE_URL}/exerciseinfo/${id}/?format=json`);
  if (res.status === 404) return undefined;
  if (!res.ok) throw new Error(`Failed to load habit (${res.status})`);

  const data: WgerExerciseInfo = await res.json();
  return toHabit(data) ?? undefined;
}
