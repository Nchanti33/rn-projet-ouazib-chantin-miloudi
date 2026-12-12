import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useState, type ComponentProps } from 'react';

import { goBack } from '@/lib/navigation';
import { BottomSheet } from '@/components/bottom-sheet';
import { QuestCompleteOverlay } from '@/components/quest-complete-overlay';
import { StatGainChips } from '@/components/stat-gain-chips';
import { StatusMessage } from '@/components/status-message';
import { CATEGORY_META } from '@/data/habit-categories';
import { useAuthContext } from '@/contexts/auth-context';
import { useCompletionsContext } from '@/contexts/completions-context';
import { useCustomHabitsContext } from '@/contexts/custom-habits-context';
import { useFavoritesContext } from '@/contexts/favorites-context';
import { useHabit } from '@/hooks/use-habit';
import { useProfile } from '@/hooks/use-profile';
import type { HabitCategory } from '@/models/habit';

type Celebration = Omit<ComponentProps<typeof QuestCompleteOverlay>, 'onContinue'>;

export default function HabitDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return (
    <BottomSheet>
      <HabitDetail id={id} />
    </BottomSheet>
  );
}

function HabitDetail({ id }: { id: string }) {
  const { state } = useHabit(id);
  const { authState } = useAuthContext();
  const { state: profileState } = useProfile();
  const { addCompletion } = useCompletionsContext();
  const { favorites, add: addFav, remove: removeFav } = useFavoritesContext();
  const [savingFav, setSavingFav] = useState(false);
  const [favError, setFavError] = useState<string | null>(null);
  const { habits: customHabits, deleteHabit } = useCustomHabitsContext();
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const [completing, setCompleting] = useState(false);
  const [completeError, setCompleteError] = useState<string | null>(null);
  const [celebration, setCelebration] = useState<Celebration | null>(null);

  // The user's own quest is read from the shared context so edits show up immediately
  const ownHabit = customHabits.find((h) => h.id === id);

  if (!ownHabit && state.status === 'loading') return <StatusMessage type="loading" />;
  if (!ownHabit && state.status === 'notFound') {
    return (
      <View style={styles.notFound}>
        <Text style={styles.notFoundText}>Quest not found</Text>
        <Pressable onPress={goBack}>
          <Text style={styles.backBtnText}>Go back</Text>
        </Pressable>
      </View>
    );
  }

  const habit = ownHabit ?? (state.status === 'success' ? state.data : null);
  if (!habit) return null;
  const meta = CATEGORY_META[habit.category as HabitCategory];
  const favId = favorites.find((f) => f.habitId === habit.id)?.id;
  const fav = favId !== undefined;
  const isAuthenticated = authState.status === 'authenticated';
  const isOwner = isAuthenticated && habit.ownerId === authState.user.uid;

  const handleDelete = async () => {
    if (!confirmDelete) { setConfirmDelete(true); return; }
    try {
      await deleteHabit(habit.id);
      if (favId) await removeFav(favId);
      goBack();
    } catch (e) {
      setDeleteError(e instanceof Error ? e.message : 'Could not delete the quest');
      setConfirmDelete(false);
    }
  };

  const handleToggleFav = async () => {
    if (!isAuthenticated) { router.push('/auth/login'); return; }
    setSavingFav(true);
    setFavError(null);
    try {
      if (favId) await removeFav(favId);
      else await addFav(habit);
    } catch (e) {
      setFavError(e instanceof Error ? e.message : 'Could not update your saved quests');
    }
    setSavingFav(false);
  };

  const handleComplete = async () => {
    if (!isAuthenticated) { router.push('/auth/login'); return; }
    const user = (authState as Extract<typeof authState, { status: 'authenticated' }>).user;
    const profile = profileState.status === 'success' ? profileState.data : null;
    setCompleting(true); // disables the button, so a double tap can't grant the XP twice
    setCompleteError(null);
    try {
      await addCompletion({
        username: profile?.username ?? user.email ?? 'Anonymous',
        habitId: habit.id,
        habitName: habit.name,
        habitCategory: habit.category,
        xpEarned: habit.xpReward,
        statGains: habit.statGains,
        completedAt: new Date().toISOString(),
      });
      setCelebration({
        habitName: habit.name,
        xpEarned: habit.xpReward,
        statGains: habit.statGains,
        before: profile && { totalXp: profile.totalXp, stats: profile.stats },
      });
    } catch (e) {
      setCompleteError(e instanceof Error ? e.message : 'Could not complete the quest');
      setCompleting(false);
    }
  };

  return (
    <>
      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
        nestedScrollEnabled
      >
        <View style={styles.topBar}>
          <Pressable style={styles.backBtn} onPress={goBack} accessibilityLabel="Close">
            <Ionicons name="close" size={20} color="#F1F1F1" />
          </Pressable>
          <Pressable
            style={styles.favBtn}
            onPress={handleToggleFav}
            disabled={savingFav}
            accessibilityLabel={fav ? 'Remove from saved quests' : 'Save this quest'}
          >
            <Ionicons name={fav ? 'heart' : 'heart-outline'} size={22} color={fav ? '#E74C3C' : '#6B7280'} />
          </Pressable>
        </View>

        {favError && <Text style={styles.deleteError}>{favError}</Text>}

        <LinearGradient
          colors={[meta.bgColor, 'transparent']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.heroGradient}
        >
          <View style={styles.categoryRow}>
            <Ionicons name="barbell-outline" size={14} color={meta.color} />
            <Text style={[styles.categoryLabel, { color: meta.color }]}>
              {meta.label.toUpperCase()}
            </Text>
          </View>
          <Text style={styles.habitName}>{habit.name}</Text>
        </LinearGradient>

        <View style={styles.statsRow}>
          <StatCard icon="flash" label="XP Reward" value={`+${habit.xpReward} XP`} color="#F39C12" />
          {habit.duration != null && (
            <StatCard icon="time-outline" label="Duration" value={`${habit.duration} min`} color="#2980B9" />
          )}
          <StatCard icon="barbell-outline" label="Difficulty" value={habit.difficulty.toUpperCase()} color={meta.color} />
        </View>

        <View style={styles.descCard}>
          <Text style={styles.descTitle}>STAT GAINS</Text>
          <StatGainChips gains={habit.statGains} />
        </View>

        {habit.description !== '' && (
          <View style={styles.descCard}>
            <Text style={styles.descTitle}>DESCRIPTION</Text>
            <Text style={styles.descText}>{habit.description}</Text>
          </View>
        )}

        {completeError && <Text style={styles.deleteError}>{completeError}</Text>}
        <Pressable
          style={({ pressed }) => [styles.completeBtn, (pressed || completing) && { opacity: 0.7 }]}
          onPress={handleComplete}
          disabled={completing}
        >
          <Ionicons name="checkmark-circle" size={20} color="#000" />
          <Text style={styles.completeBtnText}>
            {!isAuthenticated ? 'Sign in to Complete' : completing ? 'Completing...' : 'Complete Quest'}
          </Text>
        </Pressable>

        {isOwner && (
          <View style={styles.ownerActions}>
            {deleteError && <Text style={styles.deleteError}>{deleteError}</Text>}
            <View style={styles.ownerRow}>
              <Pressable
                style={[styles.ownerBtn, styles.editBtn]}
                onPress={() => router.push({ pathname: '/habits/edit/[id]', params: { id: habit.id } })}
              >
                <Ionicons name="pencil-outline" size={16} color="#F39C12" />
                <Text style={[styles.ownerBtnText, { color: '#F39C12' }]}>Edit</Text>
              </Pressable>
              <Pressable
                style={[styles.ownerBtn, styles.deleteBtn, confirmDelete && styles.deleteBtnConfirm]}
                onPress={handleDelete}
              >
                <Ionicons name="trash-outline" size={16} color={confirmDelete ? '#000' : '#E74C3C'} />
                <Text style={[styles.ownerBtnText, { color: confirmDelete ? '#000' : '#E74C3C' }]}>
                  {confirmDelete ? 'Confirm delete' : 'Delete'}
                </Text>
              </Pressable>
            </View>
            {confirmDelete && (
              <Pressable onPress={() => setConfirmDelete(false)}>
                <Text style={styles.cancelText}>Cancel</Text>
              </Pressable>
            )}
          </View>
        )}
      </ScrollView>

      {celebration && <QuestCompleteOverlay {...celebration} onContinue={goBack} />}
    </>
  );
}

function StatCard({ icon, label, value, color }: { icon: string; label: string; value: string; color: string }) {
  return (
    <View style={styles.statCard}>
      <Ionicons name={icon as never} size={18} color={color} />
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  scroll: { padding: 20, gap: 20, paddingBottom: 48 },
  topBar: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#161622',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
  },
  favBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#161622',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
  },
  heroGradient: { borderRadius: 16, padding: 24, gap: 10 },
  categoryRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  categoryLabel: { fontSize: 11, fontWeight: '800', letterSpacing: 1.4 },
  habitName: { fontSize: 26, fontWeight: '900', color: '#F1F1F1', lineHeight: 32 },
  statsRow: { flexDirection: 'row', gap: 10 },
  statCard: {
    flex: 1,
    backgroundColor: '#161622',
    borderRadius: 12,
    padding: 14,
    alignItems: 'center',
    gap: 6,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.06)',
  },
  statValue: { fontSize: 13, fontWeight: '800', color: '#F1F1F1', textAlign: 'center' },
  statLabel: { fontSize: 10, color: '#4B5563', textTransform: 'uppercase', letterSpacing: 0.8 },
  descCard: {
    backgroundColor: '#161622',
    borderRadius: 14,
    padding: 18,
    gap: 10,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.06)',
  },
  descTitle: { fontSize: 10, fontWeight: '800', color: '#4B5563', letterSpacing: 1.5 },
  descText: { fontSize: 14, color: '#8A8FA8', lineHeight: 22 },
  completeBtn: {
    backgroundColor: '#F39C12',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    paddingVertical: 16,
    borderRadius: 14,
    shadowColor: '#F39C12',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 6,
  },
  completeBtnText: { fontSize: 16, fontWeight: '800', color: '#000' },
  ownerActions: { gap: 10, alignItems: 'center' },
  ownerRow: { flexDirection: 'row', gap: 10, width: '100%' },
  ownerBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 14,
    borderRadius: 14,
    borderWidth: 1,
  },
  editBtn: { borderColor: 'rgba(243,156,18,0.5)' },
  deleteBtn: { borderColor: 'rgba(231,76,60,0.5)' },
  deleteBtnConfirm: { backgroundColor: '#E74C3C', borderColor: '#E74C3C' },
  ownerBtnText: { fontSize: 14, fontWeight: '800' },
  deleteError: { fontSize: 13, color: '#E74C3C' },
  cancelText: { fontSize: 13, color: '#6B7280' },
  notFound: { flex: 1, minHeight: 300, alignItems: 'center', justifyContent: 'center', gap: 16 },
  notFoundText: { fontSize: 18, fontWeight: '700', color: '#F1F1F1' },
  backBtnText: { fontSize: 14, color: '#F39C12' },
});
