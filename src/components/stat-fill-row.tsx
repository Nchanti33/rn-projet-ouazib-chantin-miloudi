import { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';

import { useCountUp } from '@/hooks/use-count-up';
import { STAT_META, type StatKey } from '@/models/stats';

const INTRO_MS = 350;
const GAIN_MS = 800;
/** Time between the start of the animation and the moment the bar is full. */
export const STAT_FILL_MS = INTRO_MS + GAIN_MS;

type Props = {
  statKey: StatKey;
  from: number;
  to: number;
  /** Value of a full bar. */
  scale: number;
  delay: number;
};

/** Stat bar that fills up to its old value, then to the new one with a flash of light. */
export function StatFillRow({ statKey, from, to, scale, delay }: Props) {
  const meta = STAT_META[statKey];
  const points = useSharedValue(0);
  const flash = useSharedValue(0);
  const badge = useSharedValue(0);
  const shownValue = useCountUp(from, to, GAIN_MS, delay + INTRO_MS);

  useEffect(() => {
    const ease = Easing.out(Easing.cubic);
    points.set(
      withDelay(
        delay,
        withSequence(
          withTiming(from, { duration: INTRO_MS, easing: ease }),
          withTiming(to, { duration: GAIN_MS, easing: ease })
        )
      )
    );
    flash.set(
      withDelay(
        delay + INTRO_MS,
        withSequence(
          withTiming(0.85, { duration: 120 }),
          withDelay(GAIN_MS - 120, withTiming(0, { duration: 500 }))
        )
      )
    );
    badge.set(withDelay(delay + INTRO_MS, withSpring(1, { mass: 1, stiffness: 260, damping: 16 })));
  }, [points, flash, badge, from, to, delay]);

  const fillStyle = useAnimatedStyle(() => ({
    width: `${(points.get() / scale) * 100}%`,
  }));
  const flashStyle = useAnimatedStyle(() => ({
    opacity: flash.get(),
    width: `${(Math.max(0, points.get() - from) / scale) * 100}%`,
  }));
  const badgeStyle = useAnimatedStyle(() => ({
    opacity: Math.min(1, Math.max(0, badge.get())),
    transform: [{ scale: badge.get() }],
  }));

  return (
    <View style={styles.row}>
      <View style={styles.header}>
        <Ionicons name={meta.icon} size={15} color={meta.color} />
        <Text style={styles.label}>{meta.label}</Text>
        <Animated.View style={[styles.badge, { backgroundColor: `${meta.color}26` }, badgeStyle]}>
          <Text style={[styles.badgeText, { color: meta.color }]}>+{to - from}</Text>
        </Animated.View>
        <Text style={styles.value}>{shownValue}</Text>
      </View>
      <View style={styles.track}>
        <Animated.View style={[styles.fill, { backgroundColor: meta.color }, fillStyle]} />
        <Animated.View style={[styles.flash, { left: `${(from / scale) * 100}%` }, flashStyle]} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { gap: 8 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  label: { fontSize: 14, fontWeight: '700', color: '#F1F1F1' },
  badge: { borderRadius: 10, paddingHorizontal: 8, paddingVertical: 2 },
  badgeText: { fontSize: 12, fontWeight: '800' },
  value: {
    marginLeft: 'auto',
    fontSize: 15,
    fontWeight: '800',
    color: '#F1F1F1',
    fontVariant: ['tabular-nums'],
  },
  track: {
    height: 10,
    borderRadius: 5,
    backgroundColor: 'rgba(255,255,255,0.08)',
    overflow: 'hidden',
  },
  fill: { height: '100%', borderRadius: 5 },
  flash: { position: 'absolute', top: 0, bottom: 0, backgroundColor: '#FFFFFF' },
});
