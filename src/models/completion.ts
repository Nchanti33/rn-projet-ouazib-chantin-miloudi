import type { HabitCategory } from './habit';
import type { StatGains } from './stats';

export type Completion = {
  id: string;
  userId: string;
  username: string;
  habitId: string;
  habitName: string;
  habitCategory: HabitCategory;
  xpEarned: number;
  /** Stat points granted, removed again if the completion is deleted. */
  statGains?: StatGains;
  completedAt: string;
  note?: string;
};

export type NewCompletion = Omit<Completion, 'id'>;

export type CompletionSection = {
  title: string;
  totalXp: number;
  data: Completion[];
};

export type CompletionStats = {
  count: number;
  totalXp: number;
  todayCount: number;
};

const DAY_MS = 86_400_000;
const SECTION_ORDER = ['Today', 'Yesterday', 'This Week', 'Earlier'] as const;
type SectionTitle = (typeof SECTION_ORDER)[number];

function startOfDay(date: Date): number {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
}

/** Most recent first. Sorting here avoids needing a Firestore composite index. */
export function sortCompletions(completions: Completion[]): Completion[] {
  return [...completions].sort((a, b) => b.completedAt.localeCompare(a.completedAt));
}

export function getSectionTitle(completedAt: string, now: Date = new Date()): SectionTitle {
  const today = startOfDay(now);
  const day = startOfDay(new Date(completedAt));
  if (day >= today) return 'Today';
  if (day === today - DAY_MS) return 'Yesterday';
  if (day >= today - 7 * DAY_MS) return 'This Week';
  return 'Earlier';
}

/** Groups completions into SectionList sections (Today / Yesterday / This Week / Earlier). */
export function groupCompletionsByDate(
  completions: Completion[],
  now: Date = new Date()
): CompletionSection[] {
  const buckets: Record<SectionTitle, Completion[]> = {
    Today: [],
    Yesterday: [],
    'This Week': [],
    Earlier: [],
  };

  for (const c of sortCompletions(completions)) {
    buckets[getSectionTitle(c.completedAt, now)].push(c);
  }

  return SECTION_ORDER.filter((title) => buckets[title].length > 0).map((title) => ({
    title,
    totalXp: buckets[title].reduce((sum, c) => sum + c.xpEarned, 0),
    data: buckets[title],
  }));
}

export function getCompletionStats(
  completions: Completion[],
  now: Date = new Date()
): CompletionStats {
  return {
    count: completions.length,
    totalXp: completions.reduce((sum, c) => sum + c.xpEarned, 0),
    todayCount: completions.filter((c) => getSectionTitle(c.completedAt, now) === 'Today').length,
  };
}

export function formatCompletionTime(completedAt: string): string {
  const d = new Date(completedAt);
  const hh = String(d.getHours()).padStart(2, '0');
  const mm = String(d.getMinutes()).padStart(2, '0');
  return `${d.toLocaleDateString()} · ${hh}:${mm}`;
}
