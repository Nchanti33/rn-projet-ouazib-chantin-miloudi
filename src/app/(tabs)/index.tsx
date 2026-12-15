import { useMemo } from 'react';
import { FlatList, Platform, Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Redirect, router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';

import { FilterBar } from '@/components/filter-bar';
import { HabitCard } from '@/components/habit-card';
import { tapHaptic } from '@/lib/haptics';
import { StatusMessage } from '@/components/status-message';
import { useAuthContext } from '@/contexts/auth-context';
import { useCustomHabitsContext } from '@/contexts/custom-habits-context';
import { useOnboardingContext } from '@/contexts/onboarding-context';
import { MaxContentWidth, Spacing } from '@/constants/theme';
import { useHabitFilters } from '@/hooks/use-habit-filters';
import { useHabits } from '@/hooks/use-habits';
import type { Habit } from '@/models/habit';
import { sortByFocus } from '@/models/onboarding';
import { STAT_META } from '@/models/stats';

export default function HabitCatalogueScreen() {
  const { state, reload } = useHabits();
  const { habits: customHabits } = useCustomHabitsContext();
  const { authState } = useAuthContext();
  const { state: onboarding, answers } = useOnboardingContext();
  const focus = answers?.focus;
  // The user's own quests come first, then the API ones, starting with their chosen attribute
  const allHabits = useMemo(
    () => 
      state.status === 'success'
        ? [...customHabits, ...sortByFocus(state.data, focus)]
        : customHabits,
    [state, customHabits, focus]
  );
  const { width } = useWindowDimensions();
  const numColumns = width >= 768 ? 3 : 1;

  // First visit: the onboarding comes first. Someone already signed in doesn't need it.
  if (onboarding.status === 'loading') return <StatusMessage type="loading" />;
  if (onboarding.status === 'todo') {
    if (authState.status === 'loading') return <StatusMessage type="loading" />;
    if (authState.status === 'guest') return <Redirect href="/onboarding" />;
  }

  if (state.status === 'loading') return <StatusMessage type="loading" />;
  if (state.status === 'error') {
    return <StatusMessage type="error" message={state.message} onRetry={reload} />;
  }

  return (
    <CatalogueView
      habits={allHabits}
      numColumns={numColumns}
      focusLabel={focus && STAT_META[focus].label}
    />
  );
}

type CatalogueProps = { habits: Habit[]; numColumns: number; focusLabel?: string };

function CatalogueView({ habits, numColumns, focusLabel }: CatalogueProps) {
  const { filters, setFilters, filteredItems } = useHabitFilters(habits);
  const { authState } = useAuthContext();

  const handleCreate = () => {
    // Creating a quest requires an account
    if (authState.status !== 'authenticated') router.push('/auth/login');
    else router.push('/habits/new');
  };

  const handleToggleFavorites = () => {
    if (authState.status !== 'authenticated') router.push('/auth/login');
    else setFilters({ ...filters, favoritesOnly: !filters.favoritesOnly });
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.inner}>
        <View style={styles.header}>
          <View style={styles.headerIcon}>
            <Ionicons name="skull-outline" size={20} color="#F39C12" />
          </View>
          <View>
            <Text style={styles.headerTitle}>QUEST BOARD</Text>
            <Text style={styles.headerSub}>
              {filteredItems.length} quests available{focusLabel ? ` · ${focusLabel} first` : ''}
            </Text>
          </View>
          <NewButton onPress={handleCreate} />
        </View>

        <FilterBar
          filters={filters}
          onFiltersChange={setFilters}
          onToggleFavorites={handleToggleFavorites}
        />

        <FlatList
          key={numColumns}
          numColumns={numColumns}
          data={filteredItems}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <View style={numColumns > 1 ? styles.gridItem : styles.listItem}>
              <HabitCard habit={item} onPress={() => router.push({ pathname: '/habits/[id]', params: { id: item.id } })} />
            </View>
          )}
          ListEmptyComponent={<StatusMessage type="empty" />}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
        />
      </View>
    </SafeAreaView>
  );
}

/** "New" button: squashes under the finger, its "+" spins, then the new-quest screen unfolds from it. */
function NewButton({ onPress }: { onPress: () => void }) {
  const press = useSharedValue(0);

  const style = useAnimatedStyle(() => ({ transform: [{ scale: 1 - press.get() * 0.1 }] }));
  const iconStyle = useAnimatedStyle(() => ({ transform: [{ rotate: `${press.get() * 90}deg` }] }));

  const springTo = (value: number) => press.set(withSpring(value, { damping: 12, stiffness: 320 }));

  return (
    <Pressable
      style={styles.createBtnSlot}
      onPressIn={() => springTo(1)}
      onPressOut={() => springTo(0)}
      onPress={() => {
        tapHaptic();
        onPress();
      }}
      accessibilityRole="button"
      accessibilityLabel="Create a quest"
    >
      <Animated.View style={[styles.createBtn, style]}>
        <Animated.View style={iconStyle}>
          <Ionicons name="add" size={18} color="#000" />
        </Animated.View>
        <Text style={styles.createBtnText}>New</Text>
      </Animated.View>
    </Pressable>
  );
}

const NAV_BAR_HEIGHT = 72;

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    alignItems: 'center',
    paddingTop: Platform.OS === 'web' ? NAV_BAR_HEIGHT : 0,
    backgroundColor: '#0A0A14',
  },
  inner: { flex: 1, width: '100%', maxWidth: MaxContentWidth },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 18,
    paddingTop: 18,
    paddingBottom: 4,
  },
  headerIcon: {
    width: 42,
    height: 42,
    borderRadius: 10,
    backgroundColor: 'rgba(243,156,18,0.12)',
    borderWidth: 1,
    borderColor: 'rgba(243,156,18,0.3)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '900',
    color: '#F1F1F1',
    letterSpacing: 2,
  },
  headerSub: { fontSize: 12, color: '#6B7280', marginTop: 1 },
  createBtnSlot: { marginLeft: 'auto' },
  createBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#F39C12',
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 10,
  },
  createBtnText: { fontSize: 13, fontWeight: '800', color: '#000' },
  list: { padding: Spacing.two, paddingTop: 12 },
  listItem: { marginHorizontal: Spacing.two, marginBottom: 10 },
  gridItem: { flex: 1, margin: Spacing.two },
});
