import { Platform, SectionList, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

import { StatusMessage } from '@/components/status-message';
import { CATEGORY_META } from '@/data/habit-categories';
import { useLeaderboard } from '@/hooks/use-leaderboard';
import type { Completion } from '@/models/completion';
import { MaxContentWidth } from '@/constants/theme';

const NAV_BAR_HEIGHT = 72;

export default function LeaderboardScreen() {
  const { sections, loading } = useLeaderboard();

  if (loading) return <StatusMessage type="loading" />;

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.inner}>
        <View style={styles.header}>
          <View style={styles.headerIcon}>
            <Ionicons name="trophy-outline" size={20} color="#F39C12" />
          </View>
          <View>
            <Text style={styles.headerTitle}>SCOREBOARD</Text>
            <Text style={styles.headerSub}>All completed quests</Text>
          </View>
        </View>

        <SectionList
          sections={sections}
          keyExtractor={(item) => item.id}
          renderSectionHeader={({ section: { title } }) => (
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>{title}</Text>
            </View>
          )}
          renderItem={({ item, index }) => <CompletionRow item={item} rank={index + 1} />}
          ListEmptyComponent={
            <View style={styles.empty}>
              <Ionicons name="hourglass-outline" size={40} color="#4B5563" />
              <Text style={styles.emptyTitle}>No completions yet</Text>
              <Text style={styles.emptyText}>Complete your first quest to appear here</Text>
            </View>
          }
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
          stickySectionHeadersEnabled={false}
        />
      </View>
    </SafeAreaView>
  );
}

function CompletionRow({ item, rank }: { item: Completion; rank: number }) {
  const meta = CATEGORY_META[item.habitCategory];

  return (
    <View style={styles.row}>
      <View style={[styles.rowAccent, { backgroundColor: meta.color }]} />
      <LinearGradient
        colors={[meta.bgColor, 'transparent']}
        start={{ x: 0, y: 0.5 }}
        end={{ x: 1, y: 0.5 }}
        style={styles.rowContent}
      >
        <View style={styles.rowLeft}>
          <Text style={styles.rowUsername}>{item.username}</Text>
          <Text style={styles.rowHabit} numberOfLines={1}>{item.habitName}</Text>
        </View>
        <View style={styles.rowRight}>
          <View style={styles.xpBadge}>
            <Ionicons name="flash" size={11} color="#F39C12" />
            <Text style={styles.xpText}>+{item.xpEarned} XP</Text>
          </View>
        </View>
      </LinearGradient>
    </View>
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
  headerTitle: { fontSize: 20, fontWeight: '900', color: '#F1F1F1', letterSpacing: 2 },
  headerSub: { fontSize: 12, color: '#6B7280', marginTop: 1 },
  list: { padding: 14, paddingTop: 12, gap: 8 },
  sectionHeader: {
    paddingVertical: 6,
    paddingHorizontal: 4,
    marginBottom: 4,
    marginTop: 8,
  },
  sectionTitle: {
    fontSize: 11,
    fontWeight: '800',
    color: '#4B5563',
    letterSpacing: 1.5,
    textTransform: 'uppercase',
  },
  row: {
    flexDirection: 'row',
    borderRadius: 12,
    overflow: 'hidden',
    backgroundColor: '#161622',
    marginBottom: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 4,
  },
  rowAccent: { width: 4 },
  rowContent: { flex: 1, flexDirection: 'row', alignItems: 'center', padding: 14 },
  rowLeft: { flex: 1 },
  rowUsername: { fontSize: 14, fontWeight: '700', color: '#F1F1F1' },
  rowHabit: { fontSize: 12, color: '#6B7280', marginTop: 2 },
  rowRight: { alignItems: 'flex-end' },
  xpBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(243,156,18,0.1)',
    borderWidth: 1,
    borderColor: 'rgba(243,156,18,0.3)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
  },
  xpText: { fontSize: 12, fontWeight: '700', color: '#F39C12' },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 48, gap: 12 },
  emptyTitle: { fontSize: 18, fontWeight: '700', color: '#F1F1F1' },
  emptyText: { fontSize: 13, color: '#6B7280', textAlign: 'center' },
});
