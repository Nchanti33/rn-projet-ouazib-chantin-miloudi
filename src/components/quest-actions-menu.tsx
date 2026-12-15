import { useCallback, useState, type ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Animated, {
  Extrapolation,
  interpolate,
  interpolateColor,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withSpring,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';

import { tapHaptic, warningHaptic } from '@/lib/haptics';

const SPRING = { damping: 15, stiffness: 190, mass: 0.9 };
/** Delay between items, as a fraction of the opening progress. */
const STAGGER = 0.14;

/** Open/close state of the menu, shared by the "⋯" button and the menu itself. */
export function useActionsMenu() {
  const progress = useSharedValue(0);
  const [visible, setVisible] = useState(false);
  // Delete needs a second tap; closing the menu cancels it
  const [confirmDelete, setConfirmDelete] = useState(false);

  const setOpen = useCallback(
    (open: boolean) => {
      setVisible(open);
      setConfirmDelete(false);
      progress.set(withSpring(open ? 1 : 0, SPRING));
      if (open) tapHaptic();
    },
    [progress]
  );

  return {
    progress,
    visible,
    confirmDelete,
    askDeleteConfirmation: () => setConfirmDelete(true),
    toggle:() => setOpen(!visible),
    close: () => setOpen(false),
  };
}

type Menu = ReturnType<typeof useActionsMenu>;

/** The "⋯" button: turns 90° and lights up while the menu is open. */
export function MoreButton({ menu }: { menu: Menu }) {
  const { progress } = menu;

  const style = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(progress.get(), [0, 1], ['#161622', 'rgba(243,156,18,0.18)']),
    borderColor: interpolateColor(progress.get(), [0, 1], ['rgba(255,255,255,0.08)', 'rgba(243,156,18,0.6)']),
    transform: [{ scale: interpolate(progress.get(), [0, 0.5, 1], [1, 0.88, 1]) }],
  }));
  const iconStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${progress.get() * 90}deg` }],
  }));

  return (
    <Pressable
      onPress={menu.toggle}
      accessibilityLabel={menu.visible ? 'Close quest actions' : 'Open quest actions'}
      accessibilityState={{ expanded: menu.visible }}
      hitSlop={6}
    >
      <Animated.View style={[styles.moreBtn, style]}>
        <Animated.View style={iconStyle}>
          <Ionicons name="ellipsis-horizontal" size={20} color={menu.visible ? '#F39C12' : '#F1F1F1'} />
        </Animated.View>
      </Animated.View>
    </Pressable>
  );
}

type Props = {
  menu: Menu;
  /** Distance from the top of the sheet to the bottom of the "⋯" button. */
  top: number;
  right: number;
  onEdit: () => void;
  onDelete: () => Promise<void>;
};

/**
 * Dimmed backdrop + floating card unfolding from the "⋯" button.
 * Delete asks for a second tap: the item turns red and shakes.
 */
export function QuestActionsMenu({ menu, top, right, onEdit, onDelete }: Props) {
  const { progress, visible, close, confirmDelete } = menu;
  const [deleting, setDeleting] = useState(false);
  const shake = useSharedValue(0);

  const backdropStyle = useAnimatedStyle(() => ({
    opacity: interpolate(progress.get(), [0, 1], [0, 1], Extrapolation.CLAMP),
  }));
  const cardStyle = useAnimatedStyle(() => {
    const p = progress.get();
    return {
      opacity: interpolate(p, [0, 0.35], [0, 1], Extrapolation.CLAMP),
      transform: [
        { translateY: interpolate(p, [0, 1], [-14, 0]) },
        { scale: interpolate(p, [0, 1], [0.4, 1]) },
      ],
    };
  });
  const shakeStyle = useAnimatedStyle(() => ({ transform: [{ translateX: shake.get() }] }));

  const handleEdit = () => {
    close();
    onEdit();
  };

  const handleDelete = async () => {
    if (!confirmDelete) {
      menu.askDeleteConfirmation();
      warningHaptic();
      shake.set(
        withSequence(
          withTiming(-7, { duration: 45 }),
          withRepeat(withTiming(7, { duration: 90 }), 3, true),
          withTiming(0, { duration: 45 })
        )
      );
      return;
    }
    setDeleting(true);
    try {
      await onDelete();
    } finally {
      setDeleting(false);
      close();
    }
  };

  return (
    <>
      <Animated.View
        style={[styles.backdrop, backdropStyle]}
        pointerEvents={visible ? 'auto' : 'none'}
      >
        <Pressable style={styles.fill} onPress={close} accessibilityLabel="Close quest actions" />
      </Animated.View>

      <Animated.View
        style={[styles.card, { top, right }, cardStyle]}
        pointerEvents={visible ? 'auto' : 'none'}
        accessibilityElementsHidden={!visible}
        importantForAccessibility={visible ? 'auto' : 'no-hide-descendants'}
      >
        <View style={styles.caret} />

        <MenuItem index={0} progress={progress}>
          <Pressable
            style={({ pressed }) => [styles.item, pressed && styles.itemPressed]}
            onPress={handleEdit}
          >
            <View style={[styles.itemIcon, { backgroundColor: 'rgba(243,156,18,0.14)' }]}>
              <Ionicons name="pencil" size={15} color="#F39C12" />
            </View>
            <View style={styles.itemTextWrap}>
              <Text style={styles.itemTitle}>Edit quest</Text>
              <Text style={styles.itemSub}>Change name, rewards…</Text>
            </View>
            <Ionicons name="chevron-forward" size={16} color="#4B5563" />
          </Pressable>
        </MenuItem>

        <View style={styles.separator} />

        <MenuItem index={1} progress={progress}>
          <Animated.View style={shakeStyle}>
            <Pressable
              style={({ pressed }) => [
                styles.item,
                confirmDelete && styles.itemDanger,
                pressed && styles.itemPressed,
              ]}
              onPress={handleDelete}
              disabled={deleting}
            >
              <View
                style={[
                  styles.itemIcon,
                  { backgroundColor: confirmDelete ? 'rgba(0,0,0,0.2)' : 'rgba(231,76,60,0.14)' },
                ]}
              >
                <Ionicons
                  name={confirmDelete ? 'warning' : 'trash'}
                  size={15}
                  color={confirmDelete ? '#FFF' : '#E74C3C'}
                />
              </View>
              <View style={styles.itemTextWrap}>
                <Text style={[styles.itemTitle, { color: confirmDelete ? '#FFF' : '#E74C3C' }]}>
                  {deleting ? 'Deleting…' : confirmDelete ? 'Tap again to delete' : 'Delete quest'}
                </Text>
                <Text style={[styles.itemSub, confirmDelete && { color: 'rgba(255,255,255,0.8)' }]}>
                  {confirmDelete ? 'This cannot be undone' : 'Remove it for good'}
                </Text>
              </View>
            </Pressable>
          </Animated.View>
        </MenuItem>
      </Animated.View>
    </>
  );
}

/** Slides each item in from the right, one after the other. */
function MenuItem({
  index,
  progress,
  children,
}: {
  index: number;
  progress: SharedValue<number>;
  children: ReactNode;
}) {
  const style = useAnimatedStyle(() => {
    const start = 0.15 + index * STAGGER;
    const local = interpolate(progress.get(), [start, 1], [0, 1], Extrapolation.CLAMP);
    return {
      opacity: local,
      transform: [{ translateX: (1 - local) * 24 }],
    };
  });
  return <Animated.View style={style}>{children}</Animated.View>;
}

const styles = StyleSheet.create({
  moreBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  backdrop: { ...StyleSheet.absoluteFill, backgroundColor: 'rgba(0,0,0,0.45)' },
  fill: { flex: 1 },
  card: {
    position: 'absolute',
    width: 250,
    padding: 6,
    borderRadius: 18,
    backgroundColor: '#1B1B2A',
    borderWidth: 1,
    borderColor: 'rgba(243,156,18,0.25)',
    transformOrigin: 'top right',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.5,
    shadowRadius: 24,
    elevation: 16,
  },
  caret: {
    position: 'absolute',
    top: -6,
    right: 14,
    width: 12,
    height: 12,
    backgroundColor: '#1B1B2A',
    borderTopWidth: 1,
    borderLeftWidth: 1,
    borderColor: 'rgba(243,156,18,0.25)',
    transform: [{ rotate: '45deg' }],
  },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 10,
    paddingHorizontal: 10,
    borderRadius: 12,
  },
  itemPressed: { backgroundColor: 'rgba(255,255,255,0.06)' },
  itemDanger: { backgroundColor: '#E74C3C' },
  itemIcon: {
    width: 32,
    height: 32,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  itemTextWrap: { flex: 1, gap: 1 },
  itemTitle: { fontSize: 14, fontWeight: '800', color: '#F1F1F1' },
  itemSub: { fontSize: 11, color: '#6B7280' },
  separator: { height: 1, marginHorizontal: 10, marginVertical: 2, backgroundColor: 'rgba(255,255,255,0.06)' },
});
