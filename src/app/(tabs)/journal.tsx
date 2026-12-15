import { useState } from 'react';
import { Platform, Pressable, RefreshControl, SectionList, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

import { CompletionRow } from '@/components/completion-row';
import { StatProgressChart } from '@/components/stat-progress-chart';
import { StatusMessage } from '@/components/status-message';
import { useQuestLog } from '@/hooks/use-quest-log';
import { MaxContentWidth } from '@/constants/theme';

const NAV_BAR_HEIGHT = 72;

export default function JournalScreen() {
  const {
    state,
    completions,
    sections,
    stats,
    refreshing,
    refresh,
    saveNote,
    remove,
    busyId,
    actionError,
  } = useQuestLog();
  const [expandedId, setExpandedId] = useState<string | null>(null);

  if (state.status === 'loading') return <StatusMessage type="loading" />;

  if (state.status === 'guest') {
    return (
      <SafeAreaView style={styles.safe} edges={['top']}>
        <View style={styles.centered}>
          <Ionicons name="book-outline" size={64} color="#4B5563" />
          <Text style={styles.emptyTitle}>Your quest journal</Text>
          <Text style={styles.emptyText}>Sign in to log completed quests and track your XP.</Text>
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

  if (state.status === 'error') {
    return <StatusMessage type="error" title="Journal unavailable" message={state.message} onRetry={refresh} />;
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.inner}>
        <View style={styles.header}>
          <View style={styles.headerIcon}>
            <Ionicons name="book-outline" size={20} color="#F39C12" />
          </View>
          <View style={styles.headerText}>
            <Text style={styles.headerTitle}>QUEST JOURNAL</Text>
            <Text style={styles.headerSub}>Tap an entry to add a note or delete it</Text>
          </View>
        </View>

        {actionError && (
          <View style={styles.errorBanner}>
            <Ionicons name="alert-circle-outline" size={16} color="#E74C3C" />
            <Text style={styles.errorText}>{actionError}</Text>
          </View>
        )}

        <SectionList
          sections={sections}
          keyExtractor={(item) => item.id}
          // Scrolls with the list, so the entries keep the whole screen once scrolled past
          ListHeaderComponent={
            <>
              <View style={styles.statsRow}>
                <Stat label="Quests" value={String(stats.count)} />
                <Stat label="Today" value={String(stats.todayCount)} />
                <Stat label="XP earned" value={String(stats.totalXp)} highlight />
              </View>
              {stats.count > 0 && <StatProgressChart completions={completions} />}
            </>
          }
          renderSectionHeader={({ section }) => (
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>{section.title}</Text>
              <Text style={styles.sectionXp}>+{section.totalXp} XP</Text>
            </View>
          )}
          renderItem={({ item }) => (
            <CompletionRow
              item={item}
              expanded={expandedId === item.id}
              busy={busyId === item.id}
              onToggle={() => setExpandedId((cur) => (cur === item.id ? null : item.id))}
              onSaveNote={async (note) => {
                if (await saveNote(item.id, note)) setExpandedId(null);
              }}
              onDelete={async () => {
                if (await remove(item)) setExpandedId(null);
              }}
            />
          )}
          ListEmptyComponent={
            <View style={styles.centered}>
              <Ionicons name="hourglass-outline" size={40} color="#4B5563" />
              <Text style={styles.emptyTitle}>No completed quests yet</Text>
              <Text style={styles.emptyText}>
                Open a quest and press “Complete Quest” to log it here.
              </Text>
            </View>
          }
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={refresh} tintColor="#F39C12" />
          }
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
          stickySectionHeadersEnabled={false}
          keyboardShouldPersistTaps="handled"
        />
      </View>
    </SafeAreaView>
  );
}

function Stat({ label, value, highlight }: { label: string; value: string; highlight?: boolean }) {
  return (
    <View style={styles.stat}>
      <Text style={[styles.statValue, highlight && { color: '#F39C12' }]}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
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
  headerText: { flex: 1 },
  headerTitle: { fontSize: 20, fontWeight: '900', color: '#F1F1F1', letterSpacing: 2 },
  headerSub: { fontSize: 12, color: '#6B7280', marginTop: 1 },
  statsRow: { flexDirection: 'row', gap: 10, paddingTop: 6 },
  stat: {
    flex: 1,
    backgroundColor: '#161622',
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: 'center',
    gap: 2,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.06)',
  },
  statValue: { fontSize: 18, fontWeight: '900', color: '#F1F1F1' },
  statLabel: { fontSize: 10, color: '#6B7280', textTransform: 'uppercase', letterSpacing: 0.8 },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginHorizontal: 14,
    marginTop: 12,
    padding: 10,
    borderRadius: 10,
    backgroundColor: 'rgba(231,76,60,0.1)',
    borderWidth: 1,
    borderColor: 'rgba(231,76,60,0.3)',
  },
  errorText: { flex: 1, fontSize: 12, color: '#E74C3C' },
  list: { padding: 14, paddingTop: 8, flexGrow: 1 },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 6,
    paddingHorizontal: 4,
    marginBottom: 4,
    marginTop: 8,
  },
  sectionTitle: {
    fontSize: 11,
    fontWeight: '800',
    color: '#8A8FA8',
    letterSpacing: 1.5,
    textTransform: 'uppercase',
  },
  sectionXp: { fontSize: 11, fontWeight: '700', color: '#F39C12' },
  centered: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 40, gap: 12 },
  emptyTitle: { fontSize: 18, fontWeight: '700', color: '#F1F1F1', textAlign: 'center' },
  emptyText: { fontSize: 13, color: '#8A8FA8', textAlign: 'center' },
  btn: {
    backgroundColor: '#F39C12',
    paddingHorizontal: 32,
    paddingVertical: 14,
    borderRadius: 12,
    marginTop: 8,
  },
  btnText: { fontSize: 15, fontWeight: '700', color: '#000' },
  pressed: { opacity: 0.7 },
});
