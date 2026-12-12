import { useEffect, useMemo, useState } from 'react';
import { Modal, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withSpring,
} from 'react-native-reanimated';

import { Confetti } from '@/components/confetti';
import { STAT_FILL_MS, StatFillRow } from '@/components/stat-fill-row';
import { StatGainChips } from '@/components/stat-gain-chips';
import { useCountUp } from '@/hooks/use-count-up';
import { successHaptic, tapHaptic } from '@/lib/haptics';
import { addStatGains, getStatScale, listStatGains, type StatGains, type Stats } from '@/models/stats';
import { getLevel } from '@/models/user-profile';

const STATS_DELAY = 550;
const STATS_STAGGER = 300;

type Props = {
  habitName: string;
  xpEarned: number;
  statGains: StatGains;
  /** Hero before the reward, null when the profile could not be loaded. */
  before: { totalXp: number; stats: Stats } | null;
  onContinue: () => void;
};

/** Full-screen celebration shown once a quest is completed. */
export function QuestCompleteOverlay({ habitName, xpEarned, statGains, before, onContinue }: Props) {
  const gains = useMemo(() => listStatGains(statGains), [statGains]);
  const scale = before ? getStatScale(addStatGains(before.stats, statGains)) : 0;
  const newLevel = before ? getLevel(before.totalXp + xpEarned) : 0;
  const leveledUp = before !== null && newLevel > getLevel(before.totalXp);
  const barCount = before ? gains.length : 0;

  const shownXp = useCountUp(0, xpEarned, 900, 250);
  const [visible, setVisible] = useState(true);
  const card = useSharedValue(0);
  const trophy = useSharedValue(0);

  useEffect(() => {
    card.set(withSpring(1, { mass: 1, stiffness: 180, damping: 20 }));
    trophy.set(withDelay(150, withSpring(1, { mass: 1, stiffness: 220, damping: 14 })));
  }, [card, trophy]);

  // One strong vibration, then a light tap each time a bar is full
  useEffect(() => {
    successHaptic();
    const timers = Array.from({ length: barCount }, (_, i) =>
      setTimeout(tapHaptic, STATS_DELAY + i * STATS_STAGGER + STAT_FILL_MS)
    );
    return () => timers.forEach(clearTimeout);
  }, [barCount]);

  const cardStyle = useAnimatedStyle(() => ({
    opacity: Math.min(1, Math.max(0, card.get())),
    transform: [{ translateY: (1 - card.get()) * 60 }, { scale: 0.9 + card.get() * 0.1 }],
  }));
  const trophyStyle = useAnimatedStyle(() => ({
    transform: [{ scale: trophy.get() }, { rotate: `${(1 - trophy.get()) * -35}deg` }],
  }));

  // iOS can't close this modal and the quest sheet at once: there, wait for `onDismiss`
  const close = () => {
    setVisible(false);
    if (Platform.OS !== 'ios') onContinue();
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      statusBarTranslucent
      navigationBarTranslucent
      onRequestClose={close}
      onDismiss={Platform.OS === 'ios' ? onContinue : undefined}
    >
      <View style={styles.backdrop}>
        <Animated.View style={[styles.card, cardStyle]}>
          <Animated.View style={[styles.trophy, trophyStyle]}>
            <Ionicons name="trophy" size={38} color="#F39C12" />
          </Animated.View>

          <View style={styles.titles}>
            <Text style={styles.title} accessibilityRole="header">Quest complete!</Text>
            <Text style={styles.habitName} numberOfLines={2}>{habitName}</Text>
          </View>

          <Text style={styles.xp}>+{shownXp} XP</Text>

          {leveledUp && (
            <View style={styles.levelUp}>
              <Ionicons name="arrow-up-circle" size={16} color="#000" />
              <Text style={styles.levelUpText}>Level {newLevel} reached</Text>
            </View>
          )}

          {before ? (
            <View style={styles.stats}>
              {gains.map(({ key, value }, i) => (
                <StatFillRow
                  key={key}
                  statKey={key}
                  from={before.stats[key]}
                  to={before.stats[key] + value}
                  scale={scale}
                  delay={STATS_DELAY + i * STATS_STAGGER}
                />
              ))}
            </View>
          ) : (
            <StatGainChips gains={statGains} />
          )}

          <Pressable
            style={({ pressed }) => [styles.button, pressed && styles.buttonPressed]}
            onPress={close}
            accessibilityRole="button"
          >
            <Text style={styles.buttonText}>Continue</Text>
          </Pressable>
        </Animated.View>

        <Confetti />
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    backgroundColor: 'rgba(5,5,12,0.88)',
  },
  card: {
    width: '100%',
    maxWidth: 400,
    alignItems: 'center',
    gap: 18,
    padding: 24,
    borderRadius: 24,
    backgroundColor: '#161622',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
  },
  trophy: {
    width: 80,
    height: 80,
    borderRadius: 40,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(243,156,18,0.14)',
  },
  titles: { alignItems: 'center', gap: 4 },
  title: { fontSize: 24, fontWeight: '900', color: '#F1F1F1' },
  habitName: { fontSize: 14, color: '#8A8FA8', textAlign: 'center' },
  xp: { fontSize: 36, fontWeight: '900', color: '#F39C12', fontVariant: ['tabular-nums'] },
  levelUp: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    backgroundColor: '#F39C12',
  },
  levelUpText: { fontSize: 13, fontWeight: '800', color: '#000' },
  stats: { width: '100%', gap: 16 },
  button: {
    width: '100%',
    alignItems: 'center',
    paddingVertical: 15,
    borderRadius: 14,
    backgroundColor: '#F39C12',
  },
  buttonPressed: { opacity: 0.8 },
  buttonText: { fontSize: 16, fontWeight: '800', color: '#000' },
});
