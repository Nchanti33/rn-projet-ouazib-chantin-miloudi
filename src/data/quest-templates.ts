import type { ComponentProps } from 'react';
import type { Ionicons } from '@expo/vector-icons';
import type { HabitInput } from '@/models/habit';
import { getCustomStatGains } from '@/models/rewards';
import type { StatKey } from '@/models/stats';

export type QuestTemplate = {
  id: string;
  icon: ComponentProps<typeof Ionicons>['name'];
  /** Pre-filled values of the creation form: everything stays editable. */
  input: HabitInput;
};

/** Ready-made quests offered when creating a new one: several for each stat. */
export const QUEST_TEMPLATES: QuestTemplate[] = [
  {
    id: 'pushups',
    icon: 'barbell',
    input: {
      name: '50 push-ups',
      description: 'Five sets of 10 push-ups, with one minute of rest between sets.',
      category: 'strength',
      difficulty: 'medium',
      duration: 15,
    },
  },
  {
    id: 'run',
    icon: 'walk',
    input: {
      name: 'Morning run',
      description: 'Run at a comfortable pace, you should still be able to talk.',
      category: 'cardio',
      difficulty: 'hard',
      duration: 30,
    },
  },
  {
    id: 'stretch',
    icon: 'body',
    input: {
      name: 'Full-body stretch',
      description: 'Neck, shoulders, back, hips and legs: hold each stretch for 30 seconds.',
      category: 'flexibility',
      difficulty: 'easy',
      duration: 10,
    },
  },
  {
    id: 'meditate',
    icon: 'leaf',
    input: {
      name: 'Meditate',
      description: 'Sit comfortably, close your eyes and focus on your breathing.',
      category: 'mindfulness',
      difficulty: 'easy',
      duration: 10,
    },
  },
  {
    id: 'read',
    icon: 'book',
    input: {
      name: 'Read 20 pages',
      description: 'A book, not a screen. Note one idea you want to remember.',
      category: 'learning',
      difficulty: 'medium',
      duration: 25,
    },
  },
  {
    id: 'water',
    icon: 'water',
    input: {
      name: 'Drink 2 L of water',
      description: 'Keep a bottle nearby and finish it twice during the day.',
      category: 'lifestyle',
      difficulty: 'easy',
    },
  },
  {
    id: 'squats',
    icon: 'fitness',
    input: {
      name: '100 squats',
      description: 'Split them as you like through the day. Keep your back straight.',
      category: 'strength',
      difficulty: 'hard',
    },
  },
  {
    id: 'sleep',
    icon: 'moon',
    input: {
      name: 'No screens before bed',
      description: 'Put the phone away 30 minutes before sleeping.',
      category: 'lifestyle',
      difficulty: 'medium',
    },
  },
  {
    id: 'stairs',
    icon: 'trending-up',
    input: {
      name: 'Take the stairs',
      description: 'No elevator or escalator today, every floor on foot.',
      category: 'cardio',
      difficulty: 'easy',
    },
  },
  {
    id: 'jump-rope',
    icon: 'pulse',
    input: {
      name: 'Jump rope',
      description: 'Ten rounds of one minute, with 30 seconds of rest.',
      category: 'cardio',
      difficulty: 'medium',
      duration: 15,
    },
  },
  {
    id: 'yoga',
    icon: 'accessibility',
    input: {
      name: 'Yoga session',
      description: 'Follow a beginner flow and breathe slowly in each pose.',
      category: 'flexibility',
      difficulty: 'medium',
      duration: 20,
    },
  },
  {
    id: 'gratitude',
    icon: 'create',
    input: {
      name: 'Write 3 gratitudes',
      description: 'Three things that went well today, however small.',
      category: 'mindfulness',
      difficulty: 'easy',
      duration: 5,
    },
  },
  {
    id: 'phone-free-walk',
    icon: 'footsteps',
    input: {
      name: 'Phone-free walk',
      description: 'Leave the phone at home and notice what is around you.',
      category: 'mindfulness',
      difficulty: 'medium',
      duration: 20,
    },
  },
  {
    id: 'long-meditation',
    icon: 'flower',
    input: {
      name: 'Meditate for 30 minutes',
      description: 'One long sitting. When your mind wanders, gently come back to the breath.',
      category: 'mindfulness',
      difficulty: 'hard',
      duration: 30,
    },
  },
  {
    id: 'vocabulary',
    icon: 'language',
    input: {
      name: 'Learn 10 new words',
      description: 'In a language you are learning, then use each one in a sentence.',
      category: 'learning',
      difficulty: 'easy',
      duration: 10,
    },
  },
  {
    id: 'lesson',
    icon: 'school',
    input: {
      name: 'Follow a lesson',
      description: 'One lesson of an online course, with notes on what you learned.',
      category: 'learning',
      difficulty: 'medium',
      duration: 30,
    },
  },
  {
    id: 'deep-study',
    icon: 'library',
    input: {
      name: 'Study for 1 hour',
      description: 'No notifications, one subject, a short summary at the end.',
      category: 'learning',
      difficulty: 'hard',
      duration: 60,
    },
  },
];

/** Templates that train the chosen attribute the most come first (same order as the catalogue). */
export function sortTemplatesByFocus(templates: QuestTemplate[], focus: StatKey | undefined): QuestTemplate[] {
  if (!focus) return templates;
  const points = (t: QuestTemplate) => getCustomStatGains(t.input.category, t.input.difficulty)[focus] ?? 0;
  return [...templates].sort((a, b) => points(b) - points(a));
}
