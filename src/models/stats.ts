export type StatKey = 'strength' | 'agility' | 'endurance' | 'flexibility';

/** A character's attributes (Strength, Agility, Endurance, Flexibility). */
export type Stats = Record<StatKey, number>;

/** Points granted by one quest — only the stats it trains are present. */
export type StatGains = Partial<Stats>;

export type StatMeta = {
  label: string;
  short: string;
  color: string;
  icon: 'barbell' | 'flash' | 'heart' | 'body';
};

export const STAT_KEYS: StatKey[] = ['strength', 'agility', 'endurance', 'flexibility'];

export const STAT_META: Record<StatKey, StatMeta> = {
  strength: { label: 'Strength', short: 'STR', color: '#E74C3C', icon: 'barbell' },
  agility: { label: 'Agility', short: 'AGI', color: '#2ECC71', icon: 'flash' },
  endurance: { label: 'Endurance', short: 'END', color: '#E67E22', icon: 'heart' },
  flexibility: { label: 'Flexibility', short: 'FLX', color: '#9B59B6', icon: 'body' },
};

export const EMPTY_STATS: Stats = { strength: 0, agility: 0, endurance: 0, flexibility: 0 };

/** Turns whatever Firestore returned (missing on old profiles) into a complete Stats object. */
export function normalizeStats(raw: unknown): Stats {
  const src = (raw ?? {}) as Partial<Record<StatKey, unknown>>;
  const stats = { ...EMPTY_STATS };
  for (const key of STAT_KEYS) {
    const value = src[key];
    if (typeof value === 'number' && Number.isFinite(value)) stats[key] = Math.max(0, value);
  }
  return stats;
}

/** Value of a full stat bar: the best stat, with a floor so a fresh character isn't full. */
export function getStatScale(stats: Stats): number {
  return Math.max(20, ...STAT_KEYS.map((key) => stats[key]));
}

/** Stats of a character once the points of a quest are added. */
export function addStatGains(stats: Stats, gains: StatGains): Stats {
  const result = { ...stats };
  for (const key of STAT_KEYS) result[key] += gains[key] ?? 0;
  return result;
}

/** Stats a quest trains, strongest first, without zero entries. */
export function listStatGains(gains: StatGains | undefined): { key: StatKey; value: number }[] {
  if (!gains) return [];
  return STAT_KEYS.map((key) => ({ key, value: gains[key] ?? 0 }))
    .filter((g) => g.value > 0)
    .sort((a, b) => b.value - a.value);
}
