import { useEffect, useMemo, type ReactNode } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, {
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withSpring,
} from 'react-native-reanimated';

import { CATEGORY_META } from '@/data/habit-categories';
import { QUEST_TEMPLATES, sortTemplatesByFocus, type QuestTemplate } from '@/data/quest-templates';
import { useOnboardingContext } from '@/contexts/onboarding-context';
import { useExerciseTemplates } from '@/hooks/use-exercise-templates';
import type { ExerciseTemplate } from '@/models/exercise';
import { getCustomStatGains } from '@/models/rewards';
import { listStatGains, STAT_META } from '@/models/stats';
import { tapHaptic } from '@/lib/haptics';
import { useCloseScreen } from '@/components/pop-screen';
import { XP_BY_DIFFICULTY, type HabitInput } from '@/models/habit';

const ENTER_SPRING = { damping: 14, stiffness: 140, mass: 0.8 };
const PRESS_SPRING = { damping: 15, stiffness: 320 };

type Props = {
  /** `null` = blank quest. */
  onChoose: (input: HabitInput | null) => void;
};

/** First step of "New quest": start from scratch or from a ready-made template. */
export function QuestTemplatePicker({ onChoose }: Props) {
  const close = useCloseScreen();
  const { answers } = useOnboardingContext();
  const focus = answers?.focus;
  const templates = useMemo(() => sortTemplatesByFocus(QUEST_TEMPLATES, focus), [focus]);
  const choose = (input: HabitInput | null) => {
    tapHaptic();
    onChoose(input);
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <View style={styles.topBar}>
          <Pressable style={styles.iconBtn} onPress={close} accessibilityLabel="Close">
            <Ionicons name="close" size={20} color="#F1F1F1" />
          </Pressable>
          <Text style={styles.title}>NEW QUEST</Text>
          <View style={styles.iconBtnPlaceholder} />
        </View>

        <PopIn index={0}>
          <Pressable onPress={() => choose(null)} accessibilityLabel="Blank quest">
            {({ pressed }) => (
              <Squish pressed={pressed}>
                <LinearGradient
                  colors={['rgba(243,156,18,0.22)', 'rgba(243,156,18,0.04)']}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={styles.blank}
                >
                  <View style={styles.blankIcon}>
                    <Ionicons name="add" size={28} color="#000" />
                  </View>
                  <View style={styles.blankText}>
                    <Text style={styles.blankTitle}>Blank quest</Text>
                    <Text style={styles.blankSub}>Start from scratch and fill in everything</Text>
                  </View>
                  <Ionicons name="chevron-forward" size={20} color="#F39C12" />
                </LinearGradient>
              </Squish>
            )}
          </Pressable>
        </PopIn>

        <View style={styles.sectionRow}>
          <Ionicons name="sparkles" size={13} color="#F39C12" />
          <Text style={styles.section}>OR START FROM A TEMPLATE</Text>
        </View>

        <View style={styles.grid}>
          {templates.map((t, i) => (
            <View key={t.id} style={styles.cell}>
              <PopIn index={i + 1}>
                <TemplateCard template={t} onPress={() => choose(t.input)} />
              </PopIn>
            </View>
          ))}
        </View>

        <View style={styles.sectionRow}>
          <Ionicons name="barbell" size={13} color="#F39C12" />
          <Text style={styles.section}>FROM THE EXERCISE LIBRARY</Text>
        </View>
        <Text style={styles.sectionHint}>Exercises from the free Wger database.</Text>
        <ExerciseLibrary firstIndex={templates.length + 1} onChoose={(input) => choose(input)} />
      </ScrollView>
    </SafeAreaView>
  );
}

/** Templates loaded from the Wger API, with their loading and error states. */
function ExerciseLibrary({
  firstIndex,
  onChoose,
}: {
  firstIndex: number;
  onChoose: (input: HabitInput) => void;
}) {
  const { state, reload } = useExerciseTemplates();

  if (state.status === 'loading') {
    return (
      <View style={styles.libraryState}>
        <ActivityIndicator color="#F39C12" />
        <Text style={styles.libraryText}>Loading exercises…</Text>
      </View>
    );
  }
  if (state.status === 'error') {
    return (
      <View style={styles.libraryState} role="alert">
        <Ionicons name="cloud-offline-outline" size={28} color="#E74C3C" />
        <Text style={styles.libraryText}>{state.message}</Text>
        <Pressable style={styles.retryBtn} onPress={reload} accessibilityRole="button">
          <Text style={styles.retryText}>Try again</Text>
        </Pressable>
      </View>
    );
  }
  if (state.data.length === 0) {
    return (
      <View style={styles.libraryState}>
        <Text style={styles.libraryText}>No exercises available right now.</Text>
      </View>
    );
  }
  return (
    <View style={styles.grid}>
      {state.data.map((t, i) => (
        <View key={t.id} style={styles.cell}>
          {/* Past the first rows, no extra delay: a long list must not take seconds to appear */}
          <PopIn index={firstIndex + Math.min(i, 6)}>
            <TemplateCard template={toQuestTemplate(t)} onPress={() => onChoose(t.input)} />
          </PopIn>
        </View>
      ))}
    </View>
  );
}

function toQuestTemplate(t: ExerciseTemplate): QuestTemplate {
  return { id: t.id, icon: t.input.category === 'cardio' ? 'walk' : 'barbell', input: t.input };
}

function TemplateCard({ template, onPress }: { template: QuestTemplate; onPress: () => void }) {
  const { input, icon } = template;
  const meta = CATEGORY_META[input.category];
  const gain = listStatGains(getCustomStatGains(input.category, input.difficulty))[0];

  return (
    <Pressable onPress={onPress} accessibilityLabel={`Template: ${input.name}`}>
      {({ pressed }) => (
        <Squish pressed={pressed}>
          <View style={styles.card}>
            <LinearGradient
              colors={[meta.bgColor, 'transparent']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={StyleSheet.absoluteFill}
            />
            <View style={[styles.cardIcon, { backgroundColor: meta.bgColor, borderColor: meta.color }]}>
              <Ionicons name={icon} size={20} color={meta.color} />
            </View>
            <Text style={styles.cardName} numberOfLines={2}>
              {input.name}
            </Text>
            <Text style={[styles.cardCategory, { color: meta.color }]}>{meta.label.toUpperCase()}</Text>
            <View style={styles.cardFooter}>
              <View style={styles.xpBadge}>
                <Ionicons name="flash" size={10} color="#F39C12" />
                <Text style={styles.xpText}>+{XP_BY_DIFFICULTY[input.difficulty]}</Text>
              </View>
              {gain && (
                <Text style={[styles.statText, { color: STAT_META[gain.key].color }]}>
                  +{gain.value} {STAT_META[gain.key].short}
                </Text>
              )}
              {input.duration != null && (
                <View style={styles.duration}>
                  <Ionicons name="time-outline" size={11} color="#6B7280" />
                  <Text style={styles.durationText}>{input.duration} min</Text>
                </View>
              )}
            </View>
          </View>
        </Squish>
      )}
    </Pressable>
  );
}

/** Springs in from below, slightly smaller, a little after the previous card. */
function PopIn({ index, children }: { index: number; children: ReactNode }) {
  const p = useSharedValue(0);

  useEffect(() => {
    p.set(withDelay(80 + index * 55, withSpring(1, ENTER_SPRING)));
  }, [p, index]);

  const style = useAnimatedStyle(() => ({
    opacity: interpolate(p.get(), [0, 0.6], [0, 1], 'clamp'),
    transform: [
      { translateY: interpolate(p.get(), [0, 1], [36, 0]) },
      { scale: interpolate(p.get(), [0, 1], [0.86, 1]) },
    ],
  }));

  return <Animated.View style={style}>{children}</Animated.View>;
}

/** Shrinks while pressed and bounces back on release. */
function Squish({ pressed, children }: { pressed: boolean; children: ReactNode }) {
  const s = useSharedValue(1);

  useEffect(() => {
    s.set(withSpring(pressed ? 0.94 : 1, PRESS_SPRING));
  }, [s, pressed]);

  const style = useAnimatedStyle(() => ({ transform: [{ scale: s.get() }] }));
  return <Animated.View style={style}>{children}</Animated.View>;
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#0A0A14' },
  scroll: { padding: 20, gap: 18, paddingBottom: 48, width: '100%', maxWidth: 800, alignSelf: 'center' },
  topBar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  iconBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#161622',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
  },
  iconBtnPlaceholder: { width: 40 },
  title: { fontSize: 18, fontWeight: '900', color: '#F1F1F1', letterSpacing: 1.5 },
  blank: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    padding: 18,
    borderRadius: 18,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: 'rgba(243,156,18,0.6)',
  },
  blankIcon: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: '#F39C12',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#F39C12',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.5,
    shadowRadius: 10,
    elevation: 6,
  },
  blankText: { flex: 1, gap: 2 },
  blankTitle: { fontSize: 17, fontWeight: '900', color: '#F1F1F1' },
  blankSub: { fontSize: 12, color: '#8A8FA8' },
  sectionRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 4 },
  section: { fontSize: 10, fontWeight: '800', color: '#6B7280', letterSpacing: 1.5 },
  sectionHint: { fontSize: 12, color: '#6B7280', marginTop: -12 },
  libraryState: {
    alignItems: 'center',
    gap: 10,
    padding: 24,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.06)',
    backgroundColor: '#161622',
  },
  libraryText: { fontSize: 13, color: '#8A8FA8', textAlign: 'center' },
  retryBtn: { paddingHorizontal: 20, paddingVertical: 10, borderRadius: 10, backgroundColor: '#F39C12' },
  retryText: { fontSize: 14, fontWeight: '700', color: '#000' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', marginHorizontal: -6 },
  cell: { width: '50%', padding: 6 },
  card: {
    minHeight: 150,
    padding: 14,
    gap: 6,
    borderRadius: 16,
    overflow: 'hidden',
    backgroundColor: '#161622',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.06)',
  },
  cardIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  cardName: { fontSize: 14, fontWeight: '800', color: '#F1F1F1' },
  cardCategory: { fontSize: 9, fontWeight: '800', letterSpacing: 1.2 },
  cardFooter: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 8,
    marginTop: 'auto',
    paddingTop: 6,
  },
  xpBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: 'rgba(243,156,18,0.1)',
    borderWidth: 1,
    borderColor: 'rgba(243,156,18,0.3)',
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 10,
  },
  xpText: { fontSize: 11, fontWeight: '800', color: '#F39C12' },
  statText: { fontSize: 11, fontWeight: '800' },
  duration: { flexDirection: 'row', alignItems: 'center', gap: 3 },
  durationText: { fontSize: 11, color: '#6B7280' },
});
