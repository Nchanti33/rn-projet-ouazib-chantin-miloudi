import { type ReactNode } from 'react';
import { Platform, StyleSheet, View } from 'react-native';

/**
 * Content of a screen presented as a bottom sheet.
 * iOS / Android: the sheet itself is native (`presentation: 'formSheet'` in the root layout).
 * The web version, which has no native sheet, is in bottom-sheet.web.tsx.
 */
export function BottomSheet({ children }: { children: ReactNode }) {
  return (
    <View style={styles.sheet}>
      {/* The ScrollView must stay the first child: iOS looks for it there to expand the sheet */}
      {children}
      {/* iOS draws its own grabber (`sheetGrabberVisible`) */}
      {Platform.OS === 'android' && <View style={styles.grabber} />}
    </View>
  );
}

const styles = StyleSheet.create({
  sheet: { flex: 1, backgroundColor: '#0A0A14' },
  grabber: {
    position: 'absolute',
    top: 8,
    alignSelf: 'center',
    width: 36,
    height: 4,
    borderRadius: 2,
    backgroundColor: 'rgba(255,255,255,0.25)',
  },
});
