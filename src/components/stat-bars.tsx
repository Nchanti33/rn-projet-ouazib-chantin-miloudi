import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { STAT_KEYS, STAT_META, type Stats } from '@/models/stats';

/** Bars are relative to the best stat, with a floor so a fresh character isn't full. */
const MIN_SCALE = 20;

export function StatBars({ stats }: { stats: Stats }) {
  const scale = Math.max(MIN_SCALE, ...STAT_KEYS.map((k) => stats[k]));

  return (
    <View style={styles.list}>
      {STAT_KEYS.map((key) => {
        const meta = STAT_META[key];
        const value = stats[key];
        return (
          <View key={key} style={styles.row}>
            <View style={styles.labelBox}>
              <Ionicons name={meta.icon} size={13} color={meta.color} />
              <Text style={styles.label}>{meta.label}</Text>
            </View>
            <View style={styles.track}>
              <View
                style={[
                  styles.fill,
                  { width: `${Math.round((value / scale) * 100)}%`, backgroundColor: meta.color },
                ]}
              />
            </View>
            <Text style={[styles.value, { color: meta.color }]}>{value}</Text>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  list: { gap: 10 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  labelBox: { flexDirection: 'row', alignItems: 'center', gap: 6, width: 96 },
  label: { fontSize: 12, fontWeight: '600', color: '#8A8FA8' },
  track: {
    flex: 1,
    height: 8,
    borderRadius: 4,
    backgroundColor: 'rgba(255,255,255,0.08)',
    overflow: 'hidden',
  },
  fill: { height: '100%', borderRadius: 4 },
  value: { width: 36, textAlign: 'right', fontSize: 13, fontWeight: '800' },
});
