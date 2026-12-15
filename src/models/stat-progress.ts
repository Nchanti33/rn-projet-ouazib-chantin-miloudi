import type { Completion } from './completion';
import { EMPTY_STATS, STAT_KEYS, type StatKey, type Stats } from './stats';

export type ProgressPeriod = 'day' | 'week' | 'month';

export const PERIOD_META: Record<ProgressPeriod, { label: string; count: number; range: string }> = {
  day: { label: 'Day', count: 7, range: 'last 7 days' },
  week: { label: 'Week', count: 6, range: 'last 6 weeks' },
  month: { label: 'Month', count: 6, range: 'last 6 months' },
};

export type ProgressBucket = {
  /** Short label under the bar (Mon, 2 Dec, Jul…). */
  label: string;
  /** Longer label for the selected bar (Monday 14 Dec, Week of 7 Dec…). */
  title: string;
  points: Stats;
  quests: number;
};

const DAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function startOfDay(d: Date): Date {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
}

/** Monday of the week containing `d`. */
function startOfWeek(d: Date): Date {
  const day = startOfDay(d);
  const offset = (day.getDay() + 6) % 7; // Monday = 0
  day.setDate(day.getDate() - offset);
  return day;
}

function startOfMonth(d: Date): Date {
  return new Date(d.getFullYear(), d.getMonth(), 1);
}

/** Start of each bucket, oldest first, the current one last. */
function bucketStarts(period: ProgressPeriod, now: Date): Date[] {
  const { count } = PERIOD_META[period];
  return Array.from({ length: count }, (_, i) => {
    const back = count - 1 - i;
    if (period === 'day') {
      const d = startOfDay(now);
      d.setDate(d.getDate() - back);
      return d;
    }
    if (period === 'week') {
      const d = startOfWeek(now);
      d.setDate(d.getDate() - back * 7);
      return d;
    }
    return new Date(now.getFullYear(), now.getMonth() - back, 1);
  });
}

function labels(period: ProgressPeriod, start: Date, isCurrent: boolean): Pick<ProgressBucket, 'label' | 'title'> {
  const dayMonth = `${start.getDate()} ${MONTH_NAMES[start.getMonth()]}`;
  if (period === 'day') {
    return {
      label: isCurrent ? 'Today' : DAY_NAMES[start.getDay()],
      title: isCurrent ? 'Today' : `${DAY_NAMES[start.getDay()]} ${dayMonth}`,
    };
  }
  if (period === 'week') {
    return { label: dayMonth, title: isCurrent ? 'This week' : `Week of ${dayMonth}` };
  }
  return {
    label: MONTH_NAMES[start.getMonth()],
    title: isCurrent ? 'This month' : `${MONTH_NAMES[start.getMonth()]} ${start.getFullYear()}`,
  };
}

/** Stat points earned in each day / week / month, oldest first. */
export function buildStatProgress(
  completions: Completion[],
  period: ProgressPeriod,
  now: Date = new Date()
): ProgressBucket[] {
  const starts = bucketStarts(period, now);
  const buckets: ProgressBucket[] = starts.map((start, i) => ({
    ...labels(period, start, i === starts.length - 1),
    points: { ...EMPTY_STATS },
    quests: 0,
  }));
  const startOf = period === 'day' ? startOfDay : period === 'week' ? startOfWeek : startOfMonth;
  const index = new Map(starts.map((s, i) => [s.getTime(), i]));

  for (const c of completions) {
    const i = index.get(startOf(new Date(c.completedAt)).getTime());
    if (i === undefined) continue;
    buckets[i].quests += 1;
    for (const key of STAT_KEYS) buckets[i].points[key] += c.statGains?.[key] ?? 0;
  }
  return buckets;
}

/** Points of a bucket, for one stat or all of them. */
export function bucketTotal(bucket: ProgressBucket, focus: StatKey | null): number {
  return focus ? bucket.points[focus] : STAT_KEYS.reduce((sum, k) => sum + bucket.points[k], 0);
}
