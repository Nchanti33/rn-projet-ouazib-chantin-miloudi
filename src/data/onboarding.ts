import type { Completion } from '@/models/completion';
import { XP_BY_DIFFICULTY, type HabitCategory } from '@/models/habit';
import { STAT_POINTS_BY_DIFFICULTY } from '@/models/rewards';
import type { Obstacle } from '@/models/onboarding';
import type { PendingPractice } from '@/services/onboarding-service';
import { STAT_KEYS, type StatKey } from '@/models/stats';

/** Reward of the practice quest of the onboarding: a small (easy) quest. */
export const PRACTICE_XP = XP_BY_DIFFICULTY.easy;
export const PRACTICE_POINTS = STAT_POINTS_BY_DIFFICULTY.easy;

/** Category the practice quest is filed under in the journal. */
const PRACTICE_CATEGORY: Record<StatKey, HabitCategory> = {
  strength: 'strength',
  stamina: 'cardio',
  flexibility: 'flexibility',
  mind: 'mindfulness',
  intelligence: 'learning',
};

type FocusChoice = { goal: string; heroClass: string; heroText: string; demoQuest: string };

export const FOCUS_CHOICES: Record<StatKey, FocusChoice> = {
  strength: {
    goal: 'Get stronger',
    heroClass: 'Warrior',
    heroText: 'You win by lifting a little more than yesterday.',
    demoQuest: '10 push-ups',
  },
  stamina: {
    goal: 'Have more energy',
    heroClass: 'Ranger',
    heroText: 'You win by still running when others stop.',
    demoQuest: '5-minute brisk walk',
  },
  flexibility: {
    goal: 'Feel less stiff',
    heroClass: 'Monk',
    heroText: 'You win through balance and control.',
    demoQuest: '2-minute stretch',
  },
  mind: {
    goal: 'Feel calmer',
    heroClass: 'Sage',
    heroText: 'You win by keeping a clear head when things get loud.',
    demoQuest: '2 minutes of slow breathing',
  },
  intelligence: {
    goal: 'Learn new things',
    heroClass: 'Scholar',
    heroText: 'You win by knowing a little more every day.',
    demoQuest: 'Read 5 pages',
  },
};

/** For each obstacle: we understand it, then what the app does about it. */
export const OBSTACLES: Record<Obstacle, { label: string; empathy: string; answer: string }> = {
  motivation: {
    label: 'I give up after a few days',
    empathy: "That's not laziness. Effort without any reward is hard to keep up.",
    answer: 'Here, every quest pays you right away in XP and attribute points.',
  },
  progress: {
    label: "I can't see my progress",
    empathy: 'Working hard and seeing nothing change is discouraging.',
    answer: 'Here, your level and attributes grow on screen, and your journal keeps every quest.',
  },
  start: {
    label: "I don't know where to start",
    empathy: 'Too many choices, and you end up choosing nothing.',
    answer: 'Here, quests are ready to use, and those that fit your goal come first.',
  },
  time: {
    label: "I don't have time",
    empathy: 'Your days are already full. A plan that ignores that will not last.',
    answer: 'Here, you set the pace, and you can create your own quests as short as you like.',
  },
};

export const DAILY_GOALS = [
  { value: 1, label: '1 quest a day', hint: 'Easy to keep up' },
  { value: 2, label: '2 quests a day', hint: 'A steady pace' },
  { value: 3, label: '3 quests a day', hint: 'For the determined' },
];

/** Points of the chosen attribute over the 6 days before today: a steady climb. */
const DEMO_TREND = [1, 1, 2, 2, 3, 3];
/** A few points in the other attributes too, so the chart isn't a single line. */
const DEMO_SIDE_POINTS = [0, 1, 0, 1, 1, 0];

/**
 * Fake week of quests for the onboarding preview of the progress chart: it climbs every day
 * and ends today with the practice quest the user just completed.
 */
export function buildDemoCompletions(focus: StatKey, todayPoints: number, now = new Date()): Completion[] {
  const others = STAT_KEYS.filter((k) => k !== focus);
  const day = (back: number) => {
    const d = new Date(now);
    d.setDate(d.getDate() - back);
    return d.toISOString();
  };
  const completion = (i: number, back: number, statGains: Completion['statGains']): Completion => ({
    id: `demo-${i}`,
    userId: 'demo',
    username: 'You',
    habitId: 'demo',
    habitName: FOCUS_CHOICES[focus].demoQuest,
    habitCategory: 'lifestyle',
    xpEarned: PRACTICE_XP,
    statGains,
    completedAt: day(back),
  });

  const past = DEMO_TREND.map((points, i) => {
    const back = DEMO_TREND.length - i;
    const side = others[i % others.length];
    return completion(i, back, { [focus]: points, [side]: DEMO_SIDE_POINTS[i] });
  });
  return [...past, completion(DEMO_TREND.length, 0, { [focus]: todayPoints })];
}

/** The practice quest the user just completed, as it will appear in their journal. */
export function buildPracticeQuest(focus: StatKey, now = new Date()): PendingPractice {
  return {
    habitName: FOCUS_CHOICES[focus].demoQuest,
    habitCategory: PRACTICE_CATEGORY[focus],
    xpEarned: PRACTICE_XP,
    statGains: { [focus]: PRACTICE_POINTS },
    completedAt: now.toISOString(),
  };
}
