import { createContext, useCallback, useContext, useEffect, useMemo, type ReactNode } from 'react';
import { BackHandler, Platform, Pressable, StyleSheet, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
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

/** Bouncy but settles fast: the sheet overshoots a little, then lands. */
const OPEN_SPRING = { damping: 17, stiffness: 150, mass: 0.9 };

type SheetContextValue = { close: () => void };
const SheetContext = createContext<SheetContextValue>({ close: goBack });

/** Closes the sheet with its slide-down animation, then leaves the screen. */
export function useSheet() {
  return useContext(SheetContext);
}

/** Top of the sheet: a little space above `children` (e.g. a toolbar). */
export function SheetHeader({ children }: { children?: ReactNode }) {
  return (
    <View>
      <View style={styles.headerSpace} />
      {children}
    </View>
  );
}

/** Space above the header content, for screens that place things below it. */
export const SHEET_HEADER_SPACE = 16;

/**
 * Screen presented as a bottom sheet (the route is a transparent modal).
 * Springs up from the bottom with the content following just behind. It is as tall as its
 * content and stays put: no drag, no resize. It slides away on close / back button / Escape /
 * backdrop tap. On a wide screen it is a centered dialog instead.
 */
export function BottomSheet({ children }: { children: ReactNode }) {
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const isWide = width >= 768;

  // 0 = hidden below the screen, 1 = open
  const progress = useSharedValue(0);
  // Set once closing starts, so a second tap (backdrop + button) doesn't go back twice
  const closing = useSharedValue(false);

  useEffect(() => {
    progress.set(withSpring(1, OPEN_SPRING));
  }, [progress]);

  const close = useCallback(() => {
    if (closing.get()) return;
    closing.set(true);
    progress.set(
      withTiming(0, { duration: 260, easing: Easing.in(Easing.cubic) }, (finished) => {
        if (finished) scheduleOnRN(goBack);
      })
    );
  }, [progress, closing]);

  // Android back button and Escape key close with the animation instead of a jump cut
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

  const sheetStyle = useAnimatedStyle(() => {
    const p = progress.get();
    if (isWide) {
      // Dialog: pops in from slightly smaller and lower
      return {
        opacity: interpolate(p, [0, 0.4], [0, 1], Extrapolation.CLAMP),
        transform: [{ translateY: (1 - p) * 60 }, { scale: interpolate(p, [0, 1], [0.92, 1]) }],
      };
    }
    return {
      transform: [
        { translateY: (1 - p) * height },
        // Narrower while it flies in, full width when it lands
        { scaleX: interpolate(p, [0, 1], [0.94, 1], Extrapolation.CLAMP) },
      ],
    };
  });

  // The content arrives a beat after the sheet, which gives the "unfolding" feel
  const contentStyle = useAnimatedStyle(() => {
    const p = progress.get();
    return {
      opacity: interpolate(p, [0.35, 0.9], [0, 1], Extrapolation.CLAMP),
      transform: [{ translateY: interpolate(p, [0, 1], [40, 0]) }],
    };
  });

  const contextValue = useMemo(() => ({ close }), [close]);

  return (
    <SheetContext.Provider value={contextValue}>
      <View style={[styles.container, isWide && styles.containerWide]}>
        <Animated.View style={[styles.backdrop, backdropStyle]}>
          <Pressable style={styles.fill} onPress={close} accessibilityLabel="Close" />
        </Animated.View>

        <Animated.View
          style={[
            styles.sheet,
            isWide ? styles.sheetWide : { paddingBottom: insets.bottom, maxHeight: height - insets.top },
            sheetStyle,
          ]}
          role="dialog"
        >
          <Animated.View style={[styles.content, contentStyle]}>{children}</Animated.View>
        </Animated.View>
      </View>
    </SheetContext.Provider>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'flex-end', overflow: 'hidden' },
  containerWide: { justifyContent: 'center', padding: 24 },
  backdrop: { ...StyleSheet.absoluteFill, backgroundColor: 'rgba(0,0,0,0.65)' },
  fill: { flex: 1 },
  sheet: {
    width: '100%',
    overflow: 'hidden',
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    backgroundColor: '#0A0A14',
    borderWidth: 1,
    borderBottomWidth: 0,
    borderColor: 'rgba(255,255,255,0.08)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -8 },
    shadowOpacity: 0.5,
    shadowRadius: 24,
    elevation: 24,
  },
  sheetWide: { maxWidth: 640, maxHeight: '90%', minHeight: 320, borderRadius: 28, borderBottomWidth: 1 },
  headerSpace: { height: SHEET_HEADER_SPACE },
  content: { flexShrink: 1 },
});
