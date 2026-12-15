import { type ComponentProps } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { CATEGORY_META, FILTER_CATEGORIES } from '@/data/habit-categories';
import type { HabitCategory, HabitFilters } from '@/models/habit';

type Props = {
  filters: HabitFilters;
  onFiltersChange: (filters: HabitFilters) => void;
  onToggleFavorites: () => void;
};

type IoniconName = ComponentProps<typeof Ionicons>['name'];

const CHIP_ICONS: Record<HabitCategory | 'all', IoniconName> = {
  all: 'apps-outline',
  strength: 'barbell-outline',
  cardio: 'heart-outline',
  flexibility: 'body-outline',
  mindfulness: 'leaf-outline',
  learning: 'book-outline',
  lifestyle: 'sunny-outline',
};

export function FilterBar({ filters, onFiltersChange, onToggleFavorites }: Props) {
  return (
    <View style={styles.container}>
      <View style={styles.topRow}>
        <View style={styles.searchRow}>
          <Ionicons name="search-outline" size={17} color="#6B7280" />
          <TextInput
            style={styles.input}
            placeholder="Search quests..."
            placeholderTextColor="#4B5563"
            value={filters.search}
            onChangeText={(search) => onFiltersChange({ ...filters, search })}
            clearButtonMode="while-editing"
          />
        </View>
        <TouchableOpacity
          style={[styles.favoritesBtn, filters.favoritesOnly && styles.favoritesBtnActive]}
          onPress={onToggleFavorites}
          activeOpacity={0.75}
          accessibilityRole="button"
          accessibilityLabel="Show only saved quests"
          accessibilityState={{ selected: filters.favoritesOnly }}
        >
          <Ionicons
            name={filters.favoritesOnly ? 'heart' : 'heart-outline'}
            size={20}
            color={filters.favoritesOnly ? '#E74C3C' : '#8A8FA8'}
          />
        </TouchableOpacity>
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.chips}
      >
        {FILTER_CATEGORIES.map((cat) => {
          const isSelected = filters.category === cat.value;
          const catMeta = cat.value !== 'all' ? CATEGORY_META[cat.value as HabitCategory] : null;
          // "All" has no category colour: it takes the app accent (white text stays readable)
          const chipBg = isSelected
            ? (catMeta?.color ?? '#F39C12')
            : 'rgba(255,255,255,0.07)';
          const chipBorder = isSelected
            ? 'transparent'
            : 'rgba(255,255,255,0.1)';
          const textColor = isSelected ? '#FFFFFF' : '#6B7280';
          const iconColor = isSelected ? '#FFFFFF' : '#4B5563';

          return (
            <TouchableOpacity
              key={cat.value}
              style={[styles.chip, { backgroundColor: chipBg, borderColor: chipBorder }]}
              onPress={() =>
                onFiltersChange({ ...filters, category: cat.value as HabitCategory | 'all' })
              }
              activeOpacity={0.75}
            >
              <Ionicons name={CHIP_ICONS[cat.value]} size={13} color={iconColor} />
              <Text style={[styles.chipText, { color: textColor }]}>{cat.label}</Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 12,
    paddingTop: 14,
    paddingHorizontal: 14,
  },
  topRow: { flexDirection: 'row', gap: 10 },
  favoritesBtn: {
    width: 46,
    height: 46,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
    backgroundColor: '#161622',
  },
  favoritesBtnActive: { borderColor: '#E74C3C', backgroundColor: 'rgba(231,76,60,0.15)' },
  searchRow: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: '#161622',
    borderRadius: 12,
    paddingHorizontal: 14,
    height: 46,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
  },
  input: {
    flex: 1,
    fontSize: 15,
    color: '#F1F1F1',
  },
  chips: {
    gap: 8,
    paddingBottom: 4,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
  },
  chipText: {
    fontSize: 13,
    fontWeight: '600',
  },
});
