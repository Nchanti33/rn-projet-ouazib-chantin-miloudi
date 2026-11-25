import { type ComponentProps } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { CATEGORY_META } from '@/data/habit-categories';
import type { Habit, HabitCategory } from '@/models/habit';

type Props = {
  habit: Habit;
  onPress?: (habit: Habit) => void;
};

type IoniconName = ComponentProps<typeof Ionicons>['name'];

const CATEGORY_ICONS: Record<HabitCategory, IoniconName> = {
  strength: 'barbell-outline',
  cardio: 'heart-outline',
  flexibility: 'body-outline',
  mindfulness: 'leaf-outline',
  learning: 'book-outline',
  lifestyle: 'sunny-outline',
};

export function HabitCard({ habit, onPress }: Props) {
  const meta = CATEGORY_META[habit.category];
  const icon = CATEGORY_ICONS[habit.category];
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePressIn = () => {
    // eslint-disable-next-line react-hooks/immutability
    scale.value = withSpring(0.97, { stiffness: 300, damping: 20 });
  };

  const handlePressOut = () => {
    // eslint-disable-next-line react-hooks/immutability
    scale.value = withSpring(1, { stiffness: 200, damping: 15 });
  };

  return (
    <Animated.View style={[styles.wrapper, animatedStyle]}>
      <Pressable
        style={styles.card}
        onPress={() => onPress?.(habit)}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
      >
        <View style={[styles.accent, { backgroundColor: meta.color }]} />
        <LinearGradient
          colors={[meta.bgColor, 'transparent']}
          start={{ x: 0, y: 0.5 }}
          end={{ x: 1, y: 0.5 }}
          style={styles.gradient}
        >
          <View style={styles.categoryRow}>
            <Ionicons name={icon} size={12} color={meta.color} />
            <Text style={[styles.categoryLabel, { color: meta.color }]}>
              {meta.label.toUpperCase()}
            </Text>
            {habit.ownerId && (
              <View style={styles.mineBadge}>
                <Text style={styles.mineText}>MY QUEST</Text>
              </View>
            )}
          </View>

          <Text style={styles.name} numberOfLines={2}>
            {habit.name}
          </Text>

          {habit.description !== '' && (
            <Text style={styles.description} numberOfLines={2}>
              {habit.description}
            </Text>
          )}

          <View style={styles.footer}>
            <View style={styles.xpBadge}>
              <Ionicons name="flash" size={11} color="#F39C12" />
              <Text style={styles.xp}>+{habit.xpReward} XP</Text>
            </View>
            {habit.duration != null && (
              <View style={styles.durationRow}>
                <Ionicons name="time-outline" size={12} color="#6B7280" />
                <Text style={styles.duration}>{habit.duration} min</Text>
              </View>
            )}
          </View>
        </LinearGradient>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    borderRadius: 14,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.5,
    shadowRadius: 10,
    elevation: 8,
  },
  card: {
    flexDirection: 'row',
    borderRadius: 14,
    overflow: 'hidden',
    backgroundColor: '#161622',
  },
  accent: {
    width: 4,
  },
  gradient: {
    flex: 1,
    padding: 14,
    gap: 7,
  },
  categoryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  categoryLabel: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.4,
  },
  mineBadge: {
    marginLeft: 'auto',
    backgroundColor: 'rgba(243,156,18,0.15)',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
  },
  mineText: { fontSize: 9, fontWeight: '800', color: '#F39C12', letterSpacing: 1 },
  name: {
    fontSize: 16,
    fontWeight: '800',
    color: '#F1F1F1',
    letterSpacing: 0.1,
  },
  description: {
    fontSize: 13,
    color: '#8A8FA8',
    lineHeight: 19,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 2,
  },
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
  xp: {
    fontSize: 12,
    fontWeight: '700',
    color: '#F39C12',
  },
  durationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  duration: {
    fontSize: 12,
    color: '#6B7280',
  },
});
