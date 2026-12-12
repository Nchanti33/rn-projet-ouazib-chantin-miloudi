import { useEffect, type ReactNode } from 'react';
import { Pressable, StyleSheet, View, useWindowDimensions } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';

import { goBack } from '@/lib/navigation';

/** Web version: a sheet at the bottom on small screens, a centered dialog on a computer. */
export function BottomSheet({ children }: { children: ReactNode }) {
  const { width, height } = useWindowDimensions();
  const isWide = width >= 768;
  // 0 = hidden below the screen, 1 = open
  const progress = useSharedValue(0);

  useEffect(() => {
    progress.set(withTiming(1, { duration: 320, easing: Easing.out(Easing.cubic) }));
  }, [progress]);

  const backdropStyle = useAnimatedStyle(() => ({ opacity: progress.get() }));
  const sheetStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: (1 - progress.get()) * height }],
  }));

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') goBack();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  return (
    <View style={[styles.container, isWide && styles.containerWide]}>
      <Animated.View style={[styles.backdrop, backdropStyle]}>
        <Pressable style={styles.dismissArea} onPress={goBack} accessibilityLabel="Close" />
      </Animated.View>
      <Animated.View style={[styles.sheet, isWide && styles.sheetWide, sheetStyle]} role="dialog">
        {children}
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'flex-end', overflow: 'hidden' },
  containerWide: { justifyContent: 'center', padding: 24 },
  backdrop: { ...StyleSheet.absoluteFill, backgroundColor: 'rgba(0,0,0,0.65)' },
  dismissArea: { flex: 1 },
  sheet: {
    width: '100%',
    maxHeight: '88%',
    overflow: 'hidden',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    backgroundColor: '#0A0A14',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
  },
  sheetWide: { maxWidth: 640, borderRadius: 24 },
});
