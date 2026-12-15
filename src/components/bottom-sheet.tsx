import { createContext, useCallback, useContext, useEffect, useMemo, type ReactNode } from 'react';
import { BackHandler, Platform, Pressable, StyleSheet, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  GestureDetector,
  GestureHandlerRootView,
  usePanGesture,
  type PanGesture,
} from 'react-native-gesture-handler';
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
/** Snaps back when a drag is released too early, carrying the finger's speed. */
const BACK_SPRING = { damping: 18, stiffness: 220, mass: 0.8 };
/** A drag longer than this, or a flick faster than this (points/s), closes the sheet. */
const DISMISS_DISTANCE = 110;
const DISMISS_VELOCITY = 800;
/** A flick faster than this snaps to the next height, whatever the distance. */
const SNAP_VELOCITY = 500;
/** Height of the sheet when it opens, as a share of the screen. It can be pulled up to full. */
const COLLAPSED_RATIO = 0.72;

type SheetContextValue = { close: () => void; dragGesture: PanGesture | null };
const SheetContext = createContext<SheetContextValue>({ close: goBack, dragGesture: null });

/** Closes the sheet with its slide-down animation, then leaves the screen. */
export function useSheet() {
  return useContext(SheetContext);
}

/**
 * Top of the sheet: the grabber plus `children` (e.g. a toolbar). Dragging anywhere in it
 * follows the finger and, past a threshold, closes the sheet. Buttons inside still work
 * (a tap is not a drag). Render it once per screen: a gesture has a single detector.
 */
export function SheetDragArea({ children }: { children?: ReactNode }) {
  const { dragGesture } = useSheet();
  const content = (
    <View collapsable={false}>
      <View style={styles.handleZone}>
        <View style={styles.grabber} />
      </View>
      {children}
    </View>
  );
  if (!dragGesture) return content;
  return <GestureDetector gesture={dragGesture}>{content}</GestureDetector>;
}

/**
 * Screen presented as a bottom sheet (the route is a transparent modal).
 * Springs up from the bottom with the content following just behind. On a phone it opens at
 * ~3/4 of the screen and can be pulled up to full screen or down to close; it can be dragged
 * by its top area (<SheetDragArea>, rendered by the screen; on the UI thread, so it stays fluid), and slides away on close /
 * back button / Escape / backdrop tap. On a wide screen it is a centered dialog instead.
 */
export function BottomSheet({ children }: { children: ReactNode }) {
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const isWide = width >= 768;

  // Two heights on a phone: opened at ~3/4, pulled up to the whole screen
  const minH = Math.round(height * COLLAPSED_RATIO);
  const maxH = height - insets.top - 8;

  // 0 = hidden below the screen, 1 = open
  const progress = useSharedValue(0);
  // Resting height of the sheet (phone only)
  const sheetH = useSharedValue(minH);
  // Finger movement while the sheet is dragged (positive = down)
  const drag = useSharedValue(0);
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

  const dragGesture = usePanGesture({
    // Starts after a small vertical move, gives up on a horizontal swipe
    activeOffsetY: [-8, 8],
    failOffsetX: [-24, 24],
    onUpdate: (e) => {
      'worklet';
      drag.set(e.translationY);
    },
    onDeactivate: (e) => {
      'worklet';
      const vy = e.velocityY;
      if (isWide) {
        if (e.translationY > DISMISS_DISTANCE || vy > DISMISS_VELOCITY) scheduleOnRN(close);
        else drag.set(withSpring(0, { ...BACK_SPRING, velocity: vy }));
        return;
      }
      const raw = sheetH.get() - e.translationY;
      const current = Math.min(maxH, Math.max(minH, raw));
      // How far it was pulled below its smallest height
      const below = Math.max(0, minH - raw);
      const wasCollapsed = sheetH.get() <= minH + 1;

      if (below > DISMISS_DISTANCE || (wasCollapsed && vy > DISMISS_VELOCITY)) {
        scheduleOnRN(close);
        return;
      }
      const target =
        vy < -SNAP_VELOCITY ? maxH : vy > SNAP_VELOCITY ? minH : current > (minH + maxH) / 2 ? maxH : minH;
      // Hand the finger's position over to the resting values, then spring with its speed
      sheetH.set(current);
      sheetH.set(withSpring(target, { ...BACK_SPRING, velocity: -vy }));
      drag.set(below);
      drag.set(withSpring(0, { ...BACK_SPRING, velocity: vy }));
    },
  });

  const backdropStyle = useAnimatedStyle(() => ({
    opacity:
      interpolate(progress.get(), [0, 1], [0, 1], Extrapolation.CLAMP) *
      interpolate(
        isWide ? drag.get() : Math.max(0, minH - (sheetH.get() - drag.get())),
        [0, 400],
        [1, 0.25],
        Extrapolation.CLAMP
      ),
  }));

  const sheetStyle = useAnimatedStyle(() => {
    const p = progress.get();
    if (isWide) {
      // Dialog: pops in from slightly smaller and lower
      return {
        opacity: interpolate(p, [0, 0.4], [0, 1], Extrapolation.CLAMP),
        transform: [
          { translateY: (1 - p) * 60 + Math.max(0, drag.get()) },
          { scale: interpolate(p, [0, 1], [0.92, 1]) },
        ],
      };
    }
    const raw = sheetH.get() - drag.get();
    // Pulled past full height: resists like a rubber band
    const h = raw > maxH ? maxH + (raw - maxH) / 6 : Math.max(minH, raw);
    // Pulled below the smallest height: the whole sheet follows the finger down
    const below = Math.max(0, minH - raw);
    return {
      height: h,
      transform: [
        { translateY: (1 - p) * height + below },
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

  const contextValue = useMemo(() => ({ close, dragGesture }), [close, dragGesture]);

  return (
    <SheetContext.Provider value={contextValue}>
      {/* A modal is its own native window: gestures need their own root there */}
      <GestureHandlerRootView style={[styles.container, isWide && styles.containerWide]}>
        <Animated.View style={[styles.backdrop, backdropStyle]}>
          <Pressable style={styles.fill} onPress={close} accessibilityLabel="Close" />
        </Animated.View>

        <Animated.View
          style={[
            styles.sheet,
            isWide ? styles.sheetWide : { paddingBottom: insets.bottom },
            sheetStyle,
          ]}
          role="dialog"
        >
          <Animated.View style={[isWide ? styles.contentWide : styles.contentPhone, contentStyle]}>
            {children}
          </Animated.View>
        </Animated.View>
      </GestureHandlerRootView>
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
  // Tall enough to grab easily with a thumb
  handleZone: { alignItems: 'center', justifyContent: 'center', height: 28 },
  grabber: { width: 44, height: 5, borderRadius: 3, backgroundColor: 'rgba(255,255,255,0.28)' },
  contentWide: { flexShrink: 1 },
  // On a phone the sheet's height is animated (drag up to full screen): the content fills it
  contentPhone: { flex: 1 },
});
