import type { HabitCategory } from './habit';

export type Completion = {
  id: string;
  userId: string;
  username: string;
  habitId: string;
  habitName: string;
  habitCategory: HabitCategory;
  xpEarned: number;
  completedAt: string;
};

export type CompletionSection = {
  title: string;
  data: Completion[];
};

export function groupCompletionsByDate(completions: Completion[]): CompletionSection[] {
  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const startOfYesterday = startOfToday - 86400000;
  const startOfWeek = startOfToday - 7 * 86400000;

  const buckets: Record<string, Completion[]> = {
    Today: [],
    Yesterday: [],
    'This Week': [],
    Earlier: [],
  };

  for (const c of completions) {
    const d = new Date(c.completedAt);
    const dayStart = new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();

    if (dayStart === startOfToday) buckets['Today'].push(c);
    else if (dayStart === startOfYesterday) buckets['Yesterday'].push(c);
    else if (dayStart >= startOfWeek) buckets['This Week'].push(c);
    else buckets['Earlier'].push(c);
  }

  return (['Today', 'Yesterday', 'This Week', 'Earlier'] as const)
    .filter((title) => buckets[title].length > 0)
    .map((title) => ({ title, data: buckets[title] }));
}
