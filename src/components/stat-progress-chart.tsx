import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View, type LayoutChangeEvent } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, { Defs, LinearGradient as SvgGradient, Path, Stop } from 'react-native-svg';
import Animated, {
  Easing,
  FadeIn,
  interpolate,
  interpolateColor,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';

import { useCountUp } from '@/hooks/use-count-up';
import { tapHaptic } from '@/lib/haptics';
import type { Completion } from '@/models/completion';
import {
  PERIOD_META,
  buildStatProgress,
  bucketTotal,
  type ProgressBucket,
  type ProgressPeriod,
} from '@/models/stat-progress';
import { STAT_KEYS, STAT_META, type StatKey } from '@/models/stats';

const PLOT_HEIGHT = 140;
/** Room above the highest point and around the first / last ones, so dots are not cut. */
const PAD_TOP = 12;
const PAD_X = 10;
const AXIS_WIDTH = 28;
const PERIODS: ProgressPeriod[] = ['day', 'week', 'month'];
const ACCENT = '#F39C12';
/** Everything is short and snappy: nothing should make the user wait. */
const DRAW_DURATION = 380;
const FAST_SPRING = { damping: 22, stiffness: 340, mass: 0.6 };

/** 5, 10, 20, 50, 100… just above `n`, so the grid shows round numbers. */
function niceCeil(n: number): number {
  if (n <= 5) return 5;
  const pow = 10 ** Math.floor(Math.log10(n));
  for (const m of [1, 2, 5, 10]) if (m * pow >= n) return m * pow;
  return 10 * pow;
}

type Point = { x: number; y: number };

/**
 * Smooth curve through the points. The control points are horizontal, so the curve
 * never goes above or below its points (no fake dips under zero).
 */
function smoothPath(points: Point[]): string {
  if (points.length === 0) return '';
  let d = `M ${points[0].x} ${points[0].y}`;
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1];
    const b = points[i];
    const mid = (b.x - a.x) / 2;
    d += ` C ${a.x + mid} ${a.y}, ${b.x - mid} ${b.y}, ${b.x} ${b.y}`;
  }
  return d;
}

/**
 * Stat points earned per day / week / month, as smooth curves that draw themselves
 * from left to right. Tap a point to see its breakdown, tap a stat to follow only that one.
 */
export function StatProgressChart({
  completions,
  initialFocus = null,
  periods = PERIODS,
}: {
  completions: Completion[];
  /** Stat followed when the chart appears (all of them by default). */
  initialFocus?: StatKey | null;
  /** Periods offered in the switch (the onboarding preview only has a week of data). */
  periods?: ProgressPeriod[];
}) {
  const [period, setPeriod] = useState<ProgressPeriod>(periods[0]);
  const [focus, setFocus] = useState<StatKey | null>(initialFocus);
  const buckets = useMemo(() => buildStatProgress(completions, period), [completions, period]);
  const [selected, setSelected] = useState(buckets.length - 1);

  const totals = buckets.map((b) => bucketTotal(b, focus));
  const current = buckets[selected] ?? buckets[buckets.length - 1];
  const currentTotal = bucketTotal(current, focus);
  const previousTotal = selected > 0 ? totals[selected - 1] : null;

  const choosePeriod = (p: ProgressPeriod) => {
    if (p === period) return;
    tapHaptic();
    setPeriod(p);
    setSelected(PERIOD_META[p].count - 1);
  };

  const chooseFocus = (key: StatKey | null) => {
    tapHaptic();
    setFocus((cur) => (cur === key ? null : key));
  };

  const choosePoint = (i: number) => {
    if (i === selected) return;
    tapHaptic();
    setSelected(i);
  };

  return (
    <View style={styles.card}>
      <LinearGradient
        colors={['rgba(243,156,18,0.10)', 'rgba(243,156,18,0)']}
        start={{ x: 0, y: 0 }}
        end={{ x: 0.8, y: 0.8 }}
        style={StyleSheet.absoluteFill}
        pointerEvents="none"
      />

      <View style={styles.topRow}>
        <View style={styles.titleRow}>
          <Ionicons name="analytics" size={14} color={ACCENT} />
          <Text style={styles.title}>STAT PROGRESS</Text>
        </View>
        {periods.length > 1 && <Segmented periods={periods} value={period} onChange={choosePeriod} />}
      </View>

      <Animated.View key={`${period}-${selected}-${focus ?? 'all'}`} entering={FadeIn.duration(140)} style={styles.summary}>
        <View style={styles.bigRow}>
          <BigNumber value={currentTotal} color={focus ? STAT_META[focus].color : ACCENT} />
          <Text style={styles.bigUnit}>pts</Text>
          <Trend current={currentTotal} previous={previousTotal} />
        </View>
        <Text style={styles.summarySub}>
          {current.title} · {current.quests} quest{current.quests === 1 ? '' : 's'}
          {focus ? ` · ${STAT_META[focus].label}` : ''}
        </Text>
      </Animated.View>

      <View style={styles.chips}>
        <Chip label="All" color={ACCENT} active={focus === null} onPress={() => chooseFocus(null)} />
        {STAT_KEYS.map((key) => (
          <Chip
            key={key}
            label={STAT_META[key].short}
            color={STAT_META[key].color}
            active={focus === key}
            onPress={() => chooseFocus(key)}
          />
        ))}
      </View>

      <LineChart
        buckets={buckets}
        period={period}
        focus={focus}
        selected={selected}
        onSelect={choosePoint}
      />

      <Breakdown bucket={current} focus={focus} />
    </View>
  );
}

function LineChart({
  buckets,
  period,
  focus,
  selected,
  onSelect,
}: {
  buckets: ProgressBucket[];
  period: ProgressPeriod;
  focus: StatKey | null;
  selected: number;
  onSelect: (i: number) => void;
}) {
  const [width, setWidth] = useState(0);
  const plotWidth = Math.max(0, width - AXIS_WIDTH);
  const keys = focus ? [focus] : STAT_KEYS;
  const max = niceCeil(Math.max(0, ...buckets.flatMap((b) => keys.map((k) => b.points[k]))));
  const hasPoints = buckets.some((b) => keys.some((k) => b.points[k] > 0));

  const xAt = (i: number) =>
    PAD_X + (buckets.length > 1 ? (i / (buckets.length - 1)) * (plotWidth - 2 * PAD_X) : 0);
  const yAt = (v: number) => PAD_TOP + (1 - v / max) * PLOT_HEIGHT;
  const bottom = PAD_TOP + PLOT_HEIGHT;

  const series = keys.map((k) => {
    const points = buckets.map((b, i) => ({ x: xAt(i), y: yAt(b.points[k]) }));
    const line = smoothPath(points);
    const area = `${line} L ${points[points.length - 1].x} ${bottom} L ${points[0].x} ${bottom} Z`;
    return { key: k, line, area, points };
  });

  const onLayout = (e: LayoutChangeEvent) => setWidth(e.nativeEvent.layout.width);

  return (
    <View onLayout={onLayout}>
      <View style={{ height: bottom + 4 }}>
        {/* Grid: top, middle, bottom */}
        {[max, max / 2, 0].map((v) => (
          <View key={v} style={[styles.gridLine, { top: yAt(v) }]} pointerEvents="none">
            <Text style={styles.gridLabel}>{Number.isInteger(v) ? v : v.toFixed(1)}</Text>
            <View style={styles.gridRule} />
          </View>
        ))}

        {plotWidth > 0 && (
          <View style={[styles.plot, { width: plotWidth, height: bottom + 4 }]}>
            {/* Remounted on each change: the curves draw again from left to right */}
            <Reveal key={`${period}-${focus ?? 'all'}`} width={plotWidth}>
              <Svg width={plotWidth} height={bottom + 4}>
                <Defs>
                  {series.map((s) => (
                    <SvgGradient key={s.key} id={`fill-${s.key}`} x1="0" y1="0" x2="0" y2="1">
                      <Stop offset="0" stopColor={STAT_META[s.key].color} stopOpacity={focus ? 0.38 : 0.16} />
                      <Stop offset="1" stopColor={STAT_META[s.key].color} stopOpacity={0} />
                    </SvgGradient>
                  ))}
                </Defs>
                {series.map((s) => (
                  <Path key={`a-${s.key}`} d={s.area} fill={`url(#fill-${s.key})`} />
                ))}
                {series.map((s) => (
                  <Path
                    key={`l-${s.key}`}
                    d={s.line}
                    stroke={STAT_META[s.key].color}
                    strokeWidth={focus ? 3 : 2.2}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    fill="none"
                  />
                ))}
              </Svg>
            </Reveal>

            <Guide x={xAt(selected)} top={PAD_TOP} height={PLOT_HEIGHT} />
            {series.map((s) => (
              <Dot key={s.key} point={s.points[selected]} color={STAT_META[s.key].color} />
            ))}

            {/* Touch zones: one per point, the whole height of the chart */}
            <View style={StyleSheet.absoluteFill}>
              {buckets.map((b, i) => {
                const half = buckets.length > 1 ? (plotWidth - 2 * PAD_X) / (buckets.length - 1) / 2 : plotWidth;
                return (
                  <Pressable
                    key={i}
                    onPress={() => onSelect(i)}
                    accessibilityLabel={`${b.title}: ${bucketTotal(b, focus)} points`}
                    style={[styles.hit, { left: xAt(i) - half, width: half * 2 }]}
                  />
                );
              })}
            </View>

            {!hasPoints && (
              <View style={styles.emptyOverlay} pointerEvents="none">
                <Ionicons name="sparkles-outline" size={18} color="#6B7280" />
                <Text style={styles.emptyText}>
                  No {focus ? STAT_META[focus].label.toLowerCase() : 'stat'} points in the {PERIOD_META[period].range}
                </Text>
              </View>
            )}
          </View>
        )}
      </View>

      {/* X axis labels, centered under each point */}
      <View style={styles.xAxis}>
        {plotWidth > 0 &&
          buckets.map((b, i) => (
            <Text
              key={i}
              numberOfLines={1}
              style={[
                styles.xLabel,
                { left: AXIS_WIDTH + xAt(i) - 24 },
                i === selected && styles.xLabelActive,
              ]}
            >
              {b.label}
            </Text>
          ))}
      </View>
    </View>
  );
}

/** Uncovers its content from left to right, like a pen drawing the curve. */
function Reveal({ width, children }: { width: number; children: ReactNode }) {
  const w = useSharedValue(0);

  useEffect(() => {
    w.set(withTiming(width, { duration: DRAW_DURATION, easing: Easing.out(Easing.cubic) }));
  }, [w, width]);

  const style = useAnimatedStyle(() => ({ width: w.get() }));
  return <Animated.View style={[styles.reveal, style]}>{children}</Animated.View>;
}

/** Vertical line under the selected point. */
function Guide({ x, top, height }: { x: number; top: number; height: number }) {
  const tx = useSharedValue(x);

  useEffect(() => {
    tx.set(withSpring(x, FAST_SPRING));
  }, [tx, x]);

  const style = useAnimatedStyle(() => ({ transform: [{ translateX: tx.get() - 0.5 }] }));
  return <Animated.View pointerEvents="none" style={[styles.guide, { top, height }, style]} />;
}

/** Glowing dot on the selected point of one curve; springs to the next point. */
function Dot({ point, color }: { point: Point; color: string }) {
  const x = useSharedValue(point.x);
  const y = useSharedValue(point.y);
  const pop = useSharedValue(0);

  useEffect(() => {
    x.set(withSpring(point.x, FAST_SPRING));
    y.set(withSpring(point.y, FAST_SPRING));
    pop.set(0);
    pop.set(withSpring(1, FAST_SPRING));
  }, [x, y, pop, point.x, point.y]);

  const style = useAnimatedStyle(() => ({
    transform: [
      { translateX: x.get() - 7 },
      { translateY: y.get() - 7 },
      { scale: interpolate(pop.get(), [0, 1], [0.4, 1]) },
    ],
  }));

  return (
    <Animated.View pointerEvents="none" style={[styles.dot, { borderColor: color, shadowColor: color }, style]}>
      <View style={[styles.dotCore, { backgroundColor: color }]} />
    </Animated.View>
  );
}

function BigNumber({ value, color }: { value: number; color: string }) {
  const shown = useCountUp(0, value, 280);
  return <Text style={[styles.bigNumber, { color }]}>{shown}</Text>;
}

function Trend({ current, previous }: { current: number; previous: number | null }) {
  if (previous === null || (previous === 0 && current === 0)) return null;
  const up = current >= previous;
  const label = previous === 0 ? 'new' : `${Math.abs(Math.round(((current - previous) / previous) * 100))}%`;
  const color = up ? '#2ECC71' : '#E74C3C';
  return (
    <View style={[styles.trend, { backgroundColor: up ? 'rgba(46,204,113,0.12)' : 'rgba(231,76,60,0.12)' }]}>
      <Ionicons name={up ? 'trending-up' : 'trending-down'} size={12} color={color} />
      <Text style={[styles.trendText, { color }]}>{label}</Text>
    </View>
  );
}

/** Day / Week / Month switch with a pill that slides under the active option. */
function Segmented({
  periods,
  value,
  onChange,
}: {
  periods: ProgressPeriod[];
  value: ProgressPeriod;
  onChange: (p: ProgressPeriod) => void;
}) {
  const [segWidth, setSegWidth] = useState(0);
  const index = periods.indexOf(value);
  const x = useSharedValue(0);

  useEffect(() => {
    x.set(withSpring(index * segWidth, FAST_SPRING));
  }, [x, index, segWidth]);

  const pillStyle = useAnimatedStyle(() => ({ transform: [{ translateX: x.get() }] }));

  const onLayout = (e: LayoutChangeEvent) => setSegWidth((e.nativeEvent.layout.width - 6) / periods.length);

  return (
    <View style={styles.segmented} onLayout={onLayout}>
      {segWidth > 0 && <Animated.View style={[styles.pill, { width: segWidth }, pillStyle]} />}
      {periods.map((p) => (
        <Pressable key={p} style={styles.segment} onPress={() => onChange(p)} hitSlop={4}>
          <Text style={[styles.segmentText, p === value && styles.segmentTextActive]}>
            {PERIOD_META[p].label}
          </Text>
        </Pressable>
      ))}
    </View>
  );
}

function Chip({
  label,
  color,
  active,
  onPress,
}: {
  label: string;
  color: string;
  active: boolean;
  onPress: () => void;
}) {
  const on = useSharedValue(active ? 1 : 0);

  useEffect(() => {
    on.set(withTiming(active ? 1 : 0, { duration: 160 }));
  }, [on, active]);

  const style = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(on.get(), [0, 1], ['rgba(255,255,255,0.04)', `${color}2E`]),
    borderColor: interpolateColor(on.get(), [0, 1], ['rgba(255,255,255,0.08)', color]),
  }));

  return (
    <Pressable onPress={onPress} accessibilityState={{ selected: active }}>
      <Animated.View style={[styles.chip, style]}>
        <View style={[styles.chipDot, { backgroundColor: color }]} />
        <Text style={[styles.chipText, active && { color }]}>{label}</Text>
      </Animated.View>
    </Pressable>
  );
}

/** Points of each stat at the selected point. */
function Breakdown({ bucket, focus }: { bucket: ProgressBucket; focus: StatKey | null }) {
  const best = Math.max(1, ...STAT_KEYS.map((k) => bucket.points[k]));
  return (
    <View style={styles.breakdown}>
      {STAT_KEYS.map((key) => (
        <BreakdownRow
          key={key}
          statKey={key}
          value={bucket.points[key]}
          ratio={bucket.points[key] / best}
          dimmed={focus !== null && focus !== key}
        />
      ))}
    </View>
  );
}

function BreakdownRow({
  statKey,
  value,
  ratio,
  dimmed,
}: {
  statKey: StatKey;
  value: number;
  ratio: number;
  dimmed: boolean;
}) {
  const meta = STAT_META[statKey];
  const fill = useSharedValue(0);
  const shown = useCountUp(0, value, 260);

  useEffect(() => {
    fill.set(withTiming(ratio, { duration: 260, easing: Easing.out(Easing.cubic) }));
  }, [fill, ratio]);

  const fillStyle = useAnimatedStyle(() => ({ width: `${Math.max(0, fill.get()) * 100}%` }));

  return (
    <View style={[styles.bRow, dimmed && { opacity: 0.35 }]}>
      <View style={[styles.bIcon, { backgroundColor: `${meta.color}22` }]}>
        <Ionicons name={meta.icon} size={12} color={meta.color} />
      </View>
      <Text style={styles.bLabel}>{meta.label}</Text>
      <View style={styles.bTrack}>
        <Animated.View style={[styles.bFill, { backgroundColor: meta.color }, fillStyle]} />
      </View>
      <Text style={[styles.bValue, { color: meta.color }]}>+{shown}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    marginTop: 12,
    marginBottom: 4,
    padding: 16,
    gap: 14,
    borderRadius: 20,
    overflow: 'hidden',
    backgroundColor: '#12121D',
    borderWidth: 1,
    borderColor: 'rgba(243,156,18,0.18)',
  },
  topRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  title: { fontSize: 11, fontWeight: '900', color: '#8A8FA8', letterSpacing: 1.5 },
  segmented: {
    flexDirection: 'row',
    width: 180,
    padding: 3,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.05)',
  },
  pill: {
    position: 'absolute',
    top: 3,
    bottom: 3,
    left: 3,
    borderRadius: 9,
    backgroundColor: ACCENT,
  },
  segment: { flex: 1, alignItems: 'center', paddingVertical: 6 },
  segmentText: { fontSize: 12, fontWeight: '800', color: '#8A8FA8' },
  segmentTextActive: { color: '#000' },
  summary: { gap: 2 },
  bigRow: { flexDirection: 'row', alignItems: 'baseline', gap: 6 },
  bigNumber: { fontSize: 38, fontWeight: '900', letterSpacing: -1 },
  bigUnit: { fontSize: 14, fontWeight: '800', color: '#6B7280' },
  trend: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    marginLeft: 6,
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 10,
    alignSelf: 'center',
  },
  trendText: { fontSize: 11, fontWeight: '800' },
  summarySub: { fontSize: 12, color: '#6B7280', fontWeight: '600' },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
  },
  chipDot: { width: 7, height: 7, borderRadius: 4 },
  chipText: { fontSize: 11, fontWeight: '800', color: '#8A8FA8', letterSpacing: 0.6 },
  gridLine: { position: 'absolute', left: 0, right: 0, flexDirection: 'row', alignItems: 'center', gap: 6, height: 0 },
  gridLabel: { width: AXIS_WIDTH - 6, fontSize: 9, color: '#4B5563', textAlign: 'right', fontWeight: '700' },
  gridRule: { flex: 1, height: 1, backgroundColor: 'rgba(255,255,255,0.05)' },
  plot: { position: 'absolute', top: 0, left: AXIS_WIDTH },
  reveal: { position: 'absolute', top: 0, left: 0, bottom: 0, overflow: 'hidden' },
  guide: { position: 'absolute', left: 0, width: 1, backgroundColor: 'rgba(243,156,18,0.45)' },
  dot: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: 14,
    height: 14,
    borderRadius: 7,
    borderWidth: 2,
    backgroundColor: '#12121D',
    alignItems: 'center',
    justifyContent: 'center',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.9,
    shadowRadius: 6,
    elevation: 4,
  },
  dotCore: { width: 4, height: 4, borderRadius: 2 },
  hit: { position: 'absolute', top: 0, bottom: 0 },
  xAxis: { height: 16, marginTop: 4 },
  xLabel: { position: 'absolute', width: 48, textAlign: 'center', fontSize: 10, fontWeight: '700', color: '#4B5563' },
  xLabelActive: { color: ACCENT },
  emptyOverlay: {
    position: 'absolute',
    top: PAD_TOP,
    left: 0,
    right: 0,
    height: PLOT_HEIGHT,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  emptyText: { fontSize: 12, color: '#6B7280', textAlign: 'center', fontWeight: '600' },
  breakdown: {
    gap: 10,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.06)',
  },
  bRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  bIcon: { width: 24, height: 24, borderRadius: 7, alignItems: 'center', justifyContent: 'center' },
  bLabel: { width: 74, fontSize: 12, fontWeight: '700', color: '#C5C8D6' },
  bTrack: { flex: 1, height: 6, borderRadius: 3, backgroundColor: 'rgba(255,255,255,0.06)', overflow: 'hidden' },
  bFill: { height: '100%', borderRadius: 3 },
  bValue: { width: 40, textAlign: 'right', fontSize: 12, fontWeight: '900' },
});
