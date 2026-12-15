import type { ComponentProps } from 'react';
import type { Ionicons } from '@expo/vector-icons';
import type { HabitInput } from '@/models/habit';

export type QuestTemplate = {
  id: string;
  icon: ComponentProps<typeof Ionicons>['name'];
  /** Pre-filled values of the creation form: everything stays editable. */
  input: HabitInput;
};

/** Ready-made quests offered when creating a new one. */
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
];
