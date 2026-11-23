import type { HabitCategory } from '@/models/habit';

export type CategoryMeta = {
  label: string;
  color: string;
  bgColor: string;
};

export const CATEGORY_META: Record<HabitCategory, CategoryMeta> = {
  strength: { label: 'Strength', color: '#C0392B', bgColor: 'rgba(192,57,43,0.15)' },
  cardio: { label: 'Cardio', color: '#E67E22', bgColor: 'rgba(230,126,34,0.15)' },
  flexibility: { label: 'Flexibility', color: '#27AE60', bgColor: 'rgba(39,174,96,0.15)' },
  mindfulness: { label: 'Mindfulness', color: '#8E44AD', bgColor: 'rgba(142,68,173,0.15)' },
  learning: { label: 'Learning', color: '#2980B9', bgColor: 'rgba(41,128,185,0.15)' },
  lifestyle: { label: 'Lifestyle', color: '#F39C12', bgColor: 'rgba(243,156,18,0.15)' },
};

export const FILTER_CATEGORIES: { value: HabitCategory | 'all'; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'strength', label: 'Strength' },
  { value: 'cardio', label: 'Cardio' },
  { value: 'flexibility', label: 'Flexibility' },
  { value: 'mindfulness', label: 'Mindfulness' },
  { value: 'learning', label: 'Learning' },
  { value: 'lifestyle', label: 'Lifestyle' },
];
