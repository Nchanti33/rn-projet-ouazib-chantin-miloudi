import { useMemo } from 'react';
import { FlatList, Platform, Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

import { FilterBar } from '@/components/filter-bar';
import { HabitCard } from '@/components/habit-card';
import { StatusMessage } from '@/components/status-message';
import { useAuthContext } from '@/contexts/auth-context';
import { useCustomHabitsContext } from '@/contexts/custom-habits-context';
import { MaxContentWidth, Spacing } from '@/constants/theme';
import { useHabitFilters } from '@/hooks/use-habit-filters';
import { useHabits } from '@/hooks/use-habits';
import type { Habit } from '@/models/habit';

export default function HabitCatalogueScreen() {
  const { state, reload } = useHabits();
  const { habits: customHabits } = useCustomHabitsContext();
  // The user's own quests come first, followed by the API catalogue
  const allHabits = useMemo(
    () => (state.status === 'success' ? [...customHabits, ...state.data] : customHabits),
    [state, customHabits]
  );
  const { width } = useWindowDimensions();
  const numColumns = width >= 768 ? 3 : 1;

  if (state.status === 'loading') return <StatusMessage type="loading" />;
  if (state.status === 'error') {
    return <StatusMessage type="error" message={state.message} onRetry={reload} />;
  }

  return <CatalogueView habits={allHabits} numColumns={numColumns} />;
}

function CatalogueView({ habits, numColumns }: { habits: Habit[]; numColumns: number }) {
  const { filters, setFilters, filteredItems } = useHabitFilters(habits);
  const { authState } = useAuthContext();

  const handleCreate = () => {
    // Creating a quest requires an account
    if (authState.status !== 'authenticated') router.push('/auth/login');
    else router.push('/habits/new');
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
            <Text style={styles.headerSub}>{filteredItems.length} quests available</Text>
          </View>
          <Pressable
            style={({ pressed }) => [styles.createBtn, pressed && { opacity: 0.8 }]}
            onPress={handleCreate}
            accessibilityRole="button"
            accessibilityLabel="Create a quest"
          >
            <Ionicons name="add" size={18} color="#000" />
            <Text style={styles.createBtnText}>New</Text>
          </Pressable>
        </View>

        <FilterBar filters={filters} onFiltersChange={setFilters} />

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
  createBtn: {
    marginLeft: 'auto',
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
