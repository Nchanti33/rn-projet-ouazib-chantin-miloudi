import { createContext, useCallback, useContext, useEffect, useMemo, type ReactNode } from 'react';
import { BackHandler, Platform, StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  Extrapolation,
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

import { goBack } from '@/lib/navigation';

const OPEN_SPRING = { damping: 18, stiffness: 170, mass: 0.85 };

const PopScreenContext = createContext<{ close: () => void } | null>(null);

/**
 * Close action of the current screen: the animated one inside a <PopScreen>,
 * a plain "go back" anywhere else.
 */
export function useCloseScreen(): () => void {
  return useContext(PopScreenContext)?.close ?? goBack;
}

/**
 * Screen that unfolds from the top-right corner (where the "New" button is), springs into place,
 * and folds back into that corner when closed. The route must be a transparent modal.
 */
export function PopScreen({ children }: { children: ReactNode }) {
  const progress = useSharedValue(0);
  const closing = useSharedValue(false);

  useEffect(() => {
    progress.set(withSpring(1, OPEN_SPRING));
  }, [progress]);

  const close = useCallback(() => {
    if (closing.get()) return;
    closing.set(true);
    progress.set(
      withTiming(0, { duration: 240, easing: Easing.in(Easing.cubic) }, (finished) => {
        if (finished) scheduleOnRN(goBack);
      })
    );
  }, [progress, closing]);

  useEffect(() => {
    if (Platform.OS === 'web') {
      const onKeyDown = (event: KeyboardEvent) => {
        if (event.key === 'Escape') close();
      };
      window.addEventListener('keydown', onKeyDown);
      return () => window.removeEventListener('keydown', onKeyDown);
    }
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      close();
      return true;
    });
    return () => sub.remove();
  }, [close]);

  const backdropStyle = useAnimatedStyle(() => ({
    opacity: interpolate(progress.get(), [0, 1], [0, 1], Extrapolation.CLAMP),
  }));

  const screenStyle = useAnimatedStyle(() => {
    const p = progress.get();
    return {
      opacity: interpolate(p, [0, 0.25], [0, 1], Extrapolation.CLAMP),
      // Rounded like the button while small, square once it fills the screen
      borderRadius: interpolate(p, [0, 1], [48, 0], Extrapolation.CLAMP),
      transform: [{ scale: interpolate(p, [0, 1], [0.08, 1]) }],
    };
  });

  // The content settles a beat after the screen, so it doesn't look like a flat zoom
  const contentStyle = useAnimatedStyle(() => ({
    opacity: interpolate(progress.get(), [0.45, 1], [0, 1], Extrapolation.CLAMP),
    transform: [{ translateY: interpolate(progress.get(), [0, 1], [24, 0]) }],
  }));

  const value = useMemo(() => ({ close }), [close]);

  return (
    <PopScreenContext.Provider value={value}>
      <View style={styles.root}>
        <Animated.View style={[styles.backdrop, backdropStyle]} pointerEvents="none" />
        <Animated.View style={[styles.screen, screenStyle]}>
          <Animated.View style={[styles.fill, contentStyle]}>{children}</Animated.View>
        </Animated.View>
      </View>
    </PopScreenContext.Provider>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  backdrop: { ...StyleSheet.absoluteFill, backgroundColor: 'rgba(0,0,0,0.6)' },
  screen: {
    flex: 1,
    overflow: 'hidden',
    backgroundColor: '#0A0A14',
    // Grows out of the "New" button, at the top right of the quest board
    transformOrigin: '90% 8%',
  },
  fill: { flex: 1 },
});
