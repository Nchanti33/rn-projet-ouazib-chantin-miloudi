import { useState } from 'react';
import { matchesFilters } from '@/models/habit';
import type { Habit, HabitFilters } from '@/models/habit';

export function useHabitFilters(items: Habit[]) {
  const [filters, setFilters] = useState<HabitFilters>({
    search: '',
    category: 'all',
  });

  const filteredItems = items.filter((item) => matchesFilters(item, filters));

  return { filters, setFilters, filteredItems };
}
