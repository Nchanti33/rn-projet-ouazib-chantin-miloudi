import { useState } from 'react';
import { useFavoritesContext } from '@/contexts/favorites-context';
import { matchesFilters } from '@/models/habit';
import type { Habit, HabitFilters } from '@/models/habit';

export function useHabitFilters(items: Habit[]) {
  const { favorites } = useFavoritesContext();
  const [filters, setFilters] = useState<HabitFilters>({
    search: '',
    category: 'all',
    favoritesOnly: false,
  });

  const favoriteIds = new Set(favorites.map((f) => f.habitId));
  const filteredItems = items.filter((item) => matchesFilters(item, filters, favoriteIds));

  return { filters, setFilters, filteredItems };
}
