import type { Habit, HabitCategory } from '@/models/habit';
import { XP_BY_DIFFICULTY } from '@/models/habit';

const BASE_URL = 'https://wger.de/api/v2';

type WgerTranslation = {
  language: number;
  name: string;
  description: string;
};

type WgerExerciseInfo = {
  id: number;
  category: { id: number };
  translations: WgerTranslation[];
};

type WgerListResponse = {
  count: number;
  results: WgerExerciseInfo[];
};

const CATEGORY_BY_ID: Record<number, HabitCategory> = {
  10: 'strength',
  8: 'strength',
  12: 'strength',
  14: 'cardio',
  11: 'strength',
  9: 'cardio',
  13: 'strength',
};

function stripHtml(html: string): string {
  return html.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
}

function toHabit(raw: WgerExerciseInfo): Habit | null {
  const en = raw.translations.find((t) => t.language === 2);
  if (!en?.name) return null;

  const category = CATEGORY_BY_ID[raw.category.id] ?? 'strength';

  return {
    id: String(raw.id),
    name: en.name,
    description: stripHtml(en.description),
    category,
    difficulty: 'medium',
    xpReward: XP_BY_DIFFICULTY['medium'],
    duration: category === 'cardio' ? 20 : 30,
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
