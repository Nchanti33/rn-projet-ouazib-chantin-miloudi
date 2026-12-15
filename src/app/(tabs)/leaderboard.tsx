import { FlatList, Platform, Pressable, RefreshControl, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

import { StatusMessage } from '@/components/status-message';
import { useAuthContext } from '@/contexts/auth-context';
import { useLeaderboard } from '@/hooks/use-leaderboard';
import { getLevel, type UserProfile } from '@/models/user-profile';
import { STAT_KEYS, STAT_META } from '@/models/stats';
import { MaxContentWidth } from '@/constants/theme';

const NAV_BAR_HEIGHT = 72;
const MEDAL_COLORS = ['#F1C40F', '#BDC3C7', '#CD7F32'];

export default function LeaderboardScreen() {
  const { authState } = useAuthContext();

  if (authState.status === 'loading') return <StatusMessage type="loading" />;

  if (authState.status === 'guest') {
    return (
      <SafeAreaView style={styles.safe} edges={['top']}>
        <View style={styles.centered}>
          <Ionicons name="trophy-outline" size={64} color="#4B5563" />
          <Text style={styles.emptyTitle}>Leaderboard</Text>
          <Text style={styles.emptyText}>Sign in to see how you rank against other heroes.</Text>
          <Pressable
            style={({ pressed }) => [styles.btn, pressed && styles.pressed]}
            onPress={() => router.push('/auth/login')}
          >
            <Text style={styles.btnText}>Sign In</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  return <Ranking currentUserId={authState.user.uid} />;
}

function Ranking({ currentUserId }: { currentUserId: string }) {
  const { state, refreshing, refresh, reload } = useLeaderboard();

  if (state.status === 'loading') return <StatusMessage type="loading" />;
  if (state.status === 'error') {
    return <StatusMessage type="error" title="Ranking unavailable" message={state.message} onRetry={reload} />;
  }

  const myRank = state.data.findIndex((p) => p.id === currentUserId) + 1;

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.inner}>
        <View style={styles.header}>
          <View style={styles.headerIcon}>
            <Ionicons name="trophy-outline" size={20} color="#F39C12" />
          </View>
          <View>
            <Text style={styles.headerTitle}>LEADERBOARD</Text>
            <Text style={styles.headerSub}>
              {myRank > 0 ? `You are #${myRank} of ${state.data.length}` : 'Top heroes by XP'}
            </Text>
          </View>
        </View>

        <FlatList
          data={state.data}
          keyExtractor={(item) => item.id}
          renderItem={({ item, index }) => (
            <PlayerRow player={item} rank={index + 1} isMe={item.id === currentUserId} />
          )}
          ListEmptyComponent={
            <View style={styles.centered}>
              <Ionicons name="hourglass-outline" size={40} color="#4B5563" />
              <Text style={styles.emptyTitle}>No heroes yet</Text>
              <Text style={styles.emptyText}>Complete your first quest to appear here</Text>
            </View>
          }
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={refresh} tintColor="#F39C12" />
          }
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
        />
      </View>
    </SafeAreaView>
  );
}

function PlayerRow({ player, rank, isMe }: { player: UserProfile; rank: number; isMe: boolean }) {
  const medal = MEDAL_COLORS[rank - 1];
  const accent = medal ?? (isMe ? '#F39C12' : '#2A2A3A');

  return (
    <View style={[styles.row, isMe && styles.rowMe]}>
      <View style={[styles.rowAccent, { backgroundColor: accent }]} />
      <LinearGradient
        colors={[isMe ? 'rgba(243,156,18,0.12)' : 'rgba(255,255,255,0.03)', 'transparent']}
        start={{ x: 0, y: 0.5 }}
        end={{ x: 1, y: 0.5 }}
        style={styles.rowContent}
      >
        <View style={styles.rank}>
          {medal ? (
            <Ionicons name="medal" size={22} color={medal} />
          ) : (
            <Text style={styles.rankText}>#{rank}</Text>
          )}
        </View>

        <View style={styles.rowMain}>
          <View style={styles.nameRow}>
            <Text style={styles.username} numberOfLines={1}>
              {player.username}
            </Text>
            {isMe && <Text style={styles.youTag}>YOU</Text>}
          </View>
          <View style={styles.statsLine}>
            {STAT_KEYS.map((key) => (
              <Text key={key} style={[styles.statText, { color: STAT_META[key].color }]}>
                {STAT_META[key].short} {player.stats[key]}
              </Text>
            ))}
          </View>
        </View>

        <View style={styles.rowRight}>
          <Text style={styles.level}>LVL {getLevel(player.totalXp)}</Text>
          <View style={styles.xpBadge}>
            <Ionicons name="flash" size={11} color="#F39C12" />
            <Text style={styles.xpText}>{player.totalXp} XP</Text>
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
  list: { padding: 14, paddingTop: 12, gap: 8, flexGrow: 1 },
  row: {
    flexDirection: 'row',
    borderRadius: 12,
    overflow: 'hidden',
    backgroundColor: '#161622',
    borderWidth: 1,
    borderColor: 'transparent',
  },
  rowMe: { borderColor: 'rgba(243,156,18,0.4)' },
  rowAccent: { width: 4 },
  rowContent: { flex: 1, flexDirection: 'row', alignItems: 'center', padding: 12, gap: 12 },
  rank: { width: 34, alignItems: 'center' },
  rankText: { fontSize: 14, fontWeight: '800', color: '#6B7280' },
  rowMain: { flex: 1, gap: 4 },
  nameRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  username: { fontSize: 15, fontWeight: '700', color: '#F1F1F1', flexShrink: 1 },
  youTag: {
    fontSize: 9,
    fontWeight: '900',
    color: '#000',
    backgroundColor: '#F39C12',
    paddingHorizontal: 5,
    paddingVertical: 1,
    borderRadius: 4,
    overflow: 'hidden',
  },
  statsLine: { flexDirection: 'row', flexWrap: 'wrap', columnGap: 8 },
  statText: { fontSize: 10, fontWeight: '700' },
  rowRight: { alignItems: 'flex-end', gap: 4 },
  level: { fontSize: 11, fontWeight: '800', color: '#8A8FA8', letterSpacing: 0.5 },
  xpBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(243,156,18,0.1)',
    borderWidth: 1,
    borderColor: 'rgba(243,156,18,0.3)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 20,
  },
  xpText: { fontSize: 12, fontWeight: '700', color: '#F39C12' },
  centered: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 32, gap: 12 },
  emptyTitle: { fontSize: 18, fontWeight: '700', color: '#F1F1F1' },
  emptyText: { fontSize: 13, color: '#6B7280', textAlign: 'center' },
  btn: {
    backgroundColor: '#F39C12',
    paddingHorizontal: 32,
    paddingVertical: 14,
    borderRadius: 12,
    marginTop: 8,
  },
  btnText: { fontSize: 15, fontWeight: '700', color: '#000' },
  pressed: { opacity: 0.8 },
});
