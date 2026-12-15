import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { STAT_META, listStatGains, type StatGains } from '@/models/stats';

type Props = {
  gains: StatGains | undefined;
  /** Smaller chips with the short label (STR, STA…). */
  compact?: boolean;
};

export function StatGainChips({ gains, compact = false }: Props) {
  const list = listStatGains(gains);
  if (list.length === 0) return null;

  return (
    <View style={styles.row}>
      {list.map(({ key, value }) => {
        const meta = STAT_META[key];
        return (
          <View
            key={key}
            style={[styles.chip, compact && styles.chipCompact, { borderColor: `${meta.color}55` }]}
          >
            <Ionicons name={meta.icon} size={compact ? 10 : 13} color={meta.color} />
            <Text style={[styles.text, compact && styles.textCompact, { color: meta.color }]}>
              +{value} {compact ? meta.short : meta.label}
            </Text>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    borderWidth: 1,
    borderRadius: 20,
    paddingHorizontal: 10,
    paddingVertical: 5,
    backgroundColor: 'rgba(255,255,255,0.03)',
  },
  chipCompact: { paddingHorizontal: 7, paddingVertical: 2, gap: 3 },
  text: { fontSize: 12, fontWeight: '700' },
  textCompact: { fontSize: 10 },
});
