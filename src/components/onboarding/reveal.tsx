import { useEffect, type ReactNode } from 'react';
import { type StyleProp, type ViewStyle } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withTiming,
} from 'react-native-reanimated';

type Props = { children: ReactNode; delay?: number; style?: StyleProp<ViewStyle> };

/** Fades its content in while sliding it up, once, when it appears. */
export function Reveal({ children, delay = 0, style }: Props) {
  const progress = useSharedValue(0);

  useEffect(() => {
    progress.set(
      withDelay(delay, withTiming(1, { duration: 380, easing: Easing.out(Easing.cubic) }))
    );
  }, [progress, delay]);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: progress.get(),
    transform: [{ translateY: (1 - progress.get()) * 18 }],
  }));

  return <Animated.View style={[style, animatedStyle]}>{children}</Animated.View>;
}
