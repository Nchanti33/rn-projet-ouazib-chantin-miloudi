import type { Obstacle } from '@/models/onboarding';
import type { StatKey } from '@/models/stats';

type FocusChoice = { goal: string; heroClass: string; heroText: string; demoQuest: string };

export const FOCUS_CHOICES: Record<StatKey, FocusChoice> = {
  strength: {
    goal: 'Get stronger',
    heroClass: 'Warrior',
    heroText: 'You win by lifting a little more than yesterday.',
    demoQuest: '10 push-ups',
  },
  agility: {
    goal: 'Move faster',
    heroClass: 'Ranger',
    heroText: 'You win by staying light, quick and always in motion.',
    demoQuest: '30 seconds of high knees',
  },
  endurance: {
    goal: 'Have more energy',
    heroClass: 'Guardian',
    heroText: 'You win by still standing when others stop.',
    demoQuest: '5-minute brisk walk',
  },
  flexibility: {
    goal: 'Feel less stiff',
    heroClass: 'Monk',
    heroText: 'You win through calm, balance and control.',
    demoQuest: '2-minute stretch',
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
