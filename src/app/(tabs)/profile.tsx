import { Alert, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useFocusEffect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useCallback, useMemo, useState } from 'react';

import { FavoriteRow } from '@/components/favorite-row';
import { StatBars } from '@/components/stat-bars';
import { StatusMessage } from '@/components/status-message';
import { useAuthContext } from '@/contexts/auth-context';
import { useCompletionsContext } from '@/contexts/completions-context';
import { useFavoritesContext } from '@/contexts/favorites-context';
import { useOnboardingContext } from '@/contexts/onboarding-context';
import { useProfile } from '@/hooks/use-profile';
import { FOCUS_CHOICES } from '@/data/onboarding';
import { getCompletionStats } from '@/models/completion';
import { getLevel, getLevelProgress, getXpToNextLevel } from '@/models/user-profile';
import { STAT_KEYS } from '@/models/stats';
import { MaxContentWidth } from '@/constants/theme';

const NAV_BAR_HEIGHT = 72;

export default function ProfileScreen() {
  const { authState, signOut } = useAuthContext();
  const { state: profileState, update, remove: removeProfile, refresh: refreshProfile } = useProfile();
  const { completions, refresh: refreshCompletions } = useCompletionsContext();
  const questStats = useMemo(() => getCompletionStats(completions), [completions]);

  const streak = useMemo(() => {
    if (!completions.length) return 0;
    const dates = new Set(completions.map((c) => c.completedAt.slice(0, 10)));
    const today = new Date();
    const todayStr = today.toISOString().slice(0, 10);
    const cursor = new Date(today);
    if (!dates.has(todayStr)) cursor.setDate(cursor.getDate() - 1);
    let count = 0;
    while (dates.has(cursor.toISOString().slice(0, 10))) {
      count++;
      cursor.setDate(cursor.getDate() - 1);
    }
    return count;
  }, [completions]);
  const {
    state: favState,
    favorites,
    updateNote: updateFavNote,
    remove: removeFav,
    refresh: refreshFavorites,
  } = useFavoritesContext();
  const { answers } = useOnboardingContext();
  const [editing, setEditing] = useState(false);
  const [bio, setBio] = useState('');

  // XP and the shared quest log may have changed on another screen: re-fetch on focus
  useFocusEffect(
    useCallback(() => {
      refreshProfile();
      refreshCompletions();
      refreshFavorites();
    }, [refreshProfile, refreshCompletions, refreshFavorites])
  );

  if (authState.status === 'loading') return <StatusMessage type="loading" />;

  if (authState.status === 'guest') {
    return (
      <SafeAreaView style={styles.safe} edges={['top']}>
        <View style={styles.guestContainer}>
          <Ionicons name="person-circle-outline" size={80} color="#4B5563" />
          <Text style={styles.guestTitle}>Not logged in</Text>
          <Text style={styles.guestText}>Sign in to track your quests and XP</Text>
          <Pressable style={styles.btn} onPress={() => router.push('/auth/login')}>
            <Text style={styles.btnText}>Sign In</Text>
          </Pressable>
          <Pressable style={[styles.btn, styles.btnOutline]} onPress={() => router.push('/auth/register')}>
            <Text style={[styles.btnText, { color: '#F39C12' }]}>Create Account</Text>
          </Pressable>
          <Pressable style={styles.replay} onPress={() => router.push('/settings')}>
            <Text style={styles.cancelText}>Settings</Text>
          </Pressable>
          <Pressable style={styles.replay} onPress={() => router.push('/onboarding')}>
            <Text style={styles.cancelText}>Replay the introduction</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  if (profileState.status === 'loading') return <StatusMessage type="loading" />;
  if (profileState.status === 'error') {
    return (
      <StatusMessage
        type="error"
        title="Profile unavailable"
        message={profileState.message}
        onRetry={refreshProfile}
      />
    );
  }
  if (profileState.status === 'notFound') return <StatusMessage type="empty" />;

  const profile = profileState.status === 'success' ? profileState.data : null;
  if (!profile) return null;

  const level = getLevel(profile.totalXp);
  const progress = getLevelProgress(profile.totalXp);
  const xpToNext = getXpToNextLevel(profile.totalXp);

  const handleSaveBio = async () => {
    await update({ bio });
    setEditing(false);
  };

  const handleDeleteAccount = () => {
    const confirmed =
      Platform.OS === 'web'
        ? window.confirm('This will permanently delete your profile and all your data. This cannot be undone.')
        : false;

    if (Platform.OS === 'web') {
      if (confirmed) removeProfile().then(() => signOut());
      return;
    }

    Alert.alert(
      'Delete account',
      'This will permanently delete your profile and all your data. This cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            await removeProfile();
            signOut();
          },
        },
      ]
    );
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView
        style={styles.inner}
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{profile.username[0]?.toUpperCase() ?? '?'}</Text>
          </View>
          <View style={styles.headerInfo}>
            <Text style={styles.username}>{profile.username}</Text>
            {answers?.focus ? (
              <Text style={styles.heroClass}>{FOCUS_CHOICES[answers.focus].heroClass}</Text>
            ) : null}
            {authState.status === 'authenticated' && authState.user.email ? (
              <Text style={styles.email}>{authState.user.email}</Text>
            ) : null}
          </View>
          <Pressable
            style={styles.logoutBtn}
            onPress={() => router.push('/settings')}
            accessibilityRole="button"
            accessibilityLabel="Settings"
          >
            <Ionicons name="settings-outline" size={20} color="#A0A5BA" />
          </Pressable>
          <Pressable style={styles.logoutBtn} onPress={signOut} accessibilityLabel="Sign out">
            <Ionicons name="log-out-outline" size={20} color="#6B7280" />
          </Pressable>
        </View>

        <View style={styles.xpCard}>
          <View style={styles.levelRow}>
            <View style={styles.levelBadge}>
              <Text style={styles.levelText}>LVL {level}</Text>
            </View>
            <Text style={styles.xpTotal}>{profile.totalXp} XP total</Text>
          </View>
          <View style={styles.progressBar}>
            <View style={[styles.progressFill, { width: `${Math.round(progress * 100)}%` as unknown as number }]} />
          </View>
          <Text style={styles.xpSubtext}>{xpToNext} XP to level {level + 1}</Text>
          {streak > 0 && (
            <Text style={styles.streak}>{streak} day streak</Text>
          )}
        </View>

        <View style={styles.section}>
          <View style={styles.statHeader}>
            <Text style={styles.sectionTitle}>CHARACTER STATS</Text>
            <Text style={styles.statTotal}>
              {STAT_KEYS.reduce((sum, k) => sum + profile.stats[k], 0)} pts total
            </Text>
          </View>
          <StatBars stats={profile.stats} />
        </View>

        <Pressable
          style={({ pressed }) => [styles.section, pressed && { opacity: 0.8 }]}
          onPress={() => router.push('/journal')}
        >
          <View style={styles.journalHeader}>
            <Text style={styles.sectionTitle}>QUEST JOURNAL</Text>
            <Ionicons name="chevron-forward" size={14} color="#4B5563" />
          </View>
          <View style={styles.journalStats}>
            <Text style={styles.journalValue}>{questStats.count}</Text>
            <Text style={styles.journalLabel}>quests completed</Text>
            <Text style={styles.journalValue}>
              {questStats.todayCount}
              {answers ? `/${answers.dailyGoal}` : ''}
            </Text>
            <Text style={styles.journalLabel}>{answers ? 'daily goal' : 'today'}</Text>
          </View>
          {completions[0] && (
            <Text style={styles.journalLast} numberOfLines={1}>
              Last: {completions[0].habitName} (+{completions[0].xpEarned} XP)
            </Text>
          )}
        </Pressable>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>BIO</Text>
          {editing ? (
            <View style={styles.bioEdit}>
              <TextInput
                style={styles.bioInput}
                value={bio}
                onChangeText={setBio}
                placeholder="Tell your story..."
                placeholderTextColor="#4B5563"
                multiline
                autoFocus
              />
              <View style={styles.bioActions}>
                <Pressable style={styles.saveBtn} onPress={handleSaveBio}>
                  <Text style={styles.saveBtnText}>Save</Text>
                </Pressable>
                <Pressable onPress={() => setEditing(false)}>
                  <Text style={styles.cancelText}>Cancel</Text>
                </Pressable>
              </View>
            </View>
          ) : (
            <Pressable
              style={styles.bioDisplay}
              onPress={() => { setBio(profile.bio ?? ''); setEditing(true); }}
            >
              <Text style={styles.bioText}>
                {profile.bio ?? 'Tap to add a bio...'}
              </Text>
              <Ionicons name="pencil-outline" size={14} color="#4B5563" />
            </Pressable>
          )}
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>SAVED QUESTS ({favorites.length})</Text>
          {favState.status === 'error' ? (
            <Pressable onPress={refreshFavorites}>
              <Text style={styles.favError}>
                Could not load your saved quests. Tap to try again.
              </Text>
            </Pressable>
          ) : favState.status === 'success' && favorites.length === 0 ? (
            <Text style={styles.emptyFavText}>
              No saved quests yet — tap the heart on any quest to save it.
            </Text>
          ) : (
            favorites.map((fav) => (
              <FavoriteRow
                key={fav.id}
                favorite={fav}
                onOpen={() =>
                  router.push({ pathname: '/habits/[id]', params: { id: fav.habitId } })
                }
                onSaveNote={(note) => updateFavNote(fav.id, note)}
                onRemove={() => removeFav(fav.id)}
              />
            ))
          )}
        </View>

        <Pressable style={styles.replay} onPress={() => router.push('/onboarding')}>
          <Text style={styles.cancelText}>Replay the introduction</Text>
        </Pressable>

        <Pressable style={styles.deleteBtn} onPress={handleDeleteAccount}>
          <Ionicons name="trash-outline" size={15} color="#E74C3C" />
          <Text style={styles.deleteBtnText}>Delete account</Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    alignItems: 'center',
    paddingTop: Platform.OS === 'web' ? NAV_BAR_HEIGHT : 0,
    backgroundColor: '#0A0A14',
  },
  inner: { flex: 1, width: '100%', maxWidth: MaxContentWidth },
  scroll: { padding: 18, gap: 20, paddingBottom: 48 },
  guestContainer: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 32, gap: 16 },
  guestTitle: { fontSize: 22, fontWeight: '800', color: '#F1F1F1' },
  guestText: { fontSize: 14, color: '#6B7280', textAlign: 'center' },
  btn: {
    backgroundColor: '#F39C12',
    paddingHorizontal: 32,
    paddingVertical: 14,
    borderRadius: 12,
    width: '100%',
    alignItems: 'center',
  },
  btnOutline: { backgroundColor: 'transparent', borderWidth: 1, borderColor: '#F39C12' },
  btnText: { fontSize: 15, fontWeight: '700', color: '#000' },
  header: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: 'rgba(243,156,18,0.15)',
    borderWidth: 2,
    borderColor: '#F39C12',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { fontSize: 24, fontWeight: '800', color: '#F39C12' },
  headerInfo: { flex: 1 },
  username: { fontSize: 18, fontWeight: '800', color: '#F1F1F1' },
  heroClass: { fontSize: 11, fontWeight: '700', color: '#F39C12', letterSpacing: 1, textTransform: 'uppercase', marginTop: 1 },
  email: { fontSize: 12, color: '#6B7280', marginTop: 2 },
  logoutBtn: { padding: 8 },
  xpCard: {
    backgroundColor: '#161622',
    borderRadius: 14,
    padding: 18,
    gap: 10,
    borderWidth: 1,
    borderColor: 'rgba(243,156,18,0.2)',
  },
  levelRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  levelBadge: {
    backgroundColor: 'rgba(243,156,18,0.15)',
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(243,156,18,0.4)',
  },
  levelText: { fontSize: 13, fontWeight: '800', color: '#F39C12', letterSpacing: 1 },
  xpTotal: { fontSize: 13, color: '#6B7280' },
  progressBar: {
    height: 8,
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressFill: { height: '100%', backgroundColor: '#F39C12', borderRadius: 4 },
  xpSubtext: { fontSize: 11, color: '#6B7280' },
  streak: { fontSize: 12, fontWeight: '700', color: '#F39C12' },
  statHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  statTotal: { fontSize: 11, color: '#4B5563' },
  section: {
    backgroundColor: '#161622',
    borderRadius: 14,
    padding: 16,
    gap: 12,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.06)',
  },
  sectionTitle: {
    fontSize: 10,
    fontWeight: '800',
    color: '#4B5563',
    letterSpacing: 1.5,
    textTransform: 'uppercase',
  },
  bioDisplay: { flexDirection: 'row', alignItems: 'flex-start', gap: 8 },
  bioText: { flex: 1, fontSize: 14, color: '#8A8FA8', lineHeight: 20 },
  bioEdit: { gap: 10 },
  bioInput: {
    color: '#F1F1F1',
    fontSize: 14,
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderRadius: 8,
    padding: 12,
    minHeight: 80,
    textAlignVertical: 'top',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  bioActions: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  saveBtn: {
    backgroundColor: '#F39C12',
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderRadius: 8,
  },
  saveBtnText: { fontSize: 13, fontWeight: '700', color: '#000' },
  cancelText: { fontSize: 13, color: '#6B7280' },
  journalHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  journalStats: { flexDirection: 'row', alignItems: 'baseline', gap: 6, flexWrap: 'wrap' },
  journalValue: { fontSize: 20, fontWeight: '900', color: '#F39C12' },
  journalLabel: { fontSize: 12, color: '#8A8FA8', marginRight: 10 },
  journalLast: { fontSize: 12, color: '#6B7280' },
  emptyFavText: { fontSize: 13, color: '#4B5563', lineHeight: 20 },
  favError: { fontSize: 13, color: '#E74C3C' },
  replay: { alignSelf: 'center', padding: 12 },
  deleteBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    alignSelf: 'center',
    padding: 12,
  },
  deleteBtnText: { fontSize: 13, color: '#E74C3C' },
});
