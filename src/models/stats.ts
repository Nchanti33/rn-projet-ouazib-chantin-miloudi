export type StatKey = 'strength' | 'stamina' | 'flexibility' | 'mind' | 'intelligence';

/** A character's attributes (Strength, Stamina, Flexibility, Mind, Intelligence). */
export type Stats = Record<StatKey, number>;

/** Points granted by one quest — only the stats it trains are present. */
export type StatGains = Partial<Stats>;

export type StatMeta = {
  label: string;
  short: string;
  color: string;
  icon: 'barbell' | 'heart' | 'body' | 'leaf' | 'bulb';
};

export const STAT_KEYS: StatKey[] = ['strength', 'stamina', 'flexibility', 'mind', 'intelligence'];

export const STAT_META: Record<StatKey, StatMeta> = {
  strength: { label: 'Strength', short: 'STR', color: '#E74C3C', icon: 'barbell' },
  stamina: { label: 'Stamina', short: 'STA', color: '#E67E22', icon: 'heart' },
  flexibility: { label: 'Flexibility', short: 'FLX', color: '#9B59B6', icon: 'body' },
  mind: { label: 'Mind', short: 'MND', color: '#1ABC9C', icon: 'leaf' },
  intelligence: { label: 'Intelligence', short: 'INT', color: '#3498DB', icon: 'bulb' },
};

export const EMPTY_STATS: Stats = { strength: 0, stamina: 0, flexibility: 0, mind: 0, intelligence: 0 };

export function isStatKey(value: unknown): value is StatKey {
  return typeof value === 'string' && (STAT_KEYS as string[]).includes(value);
}

/**
 * Stats from before the rework: Endurance became Stamina, Agility was removed.
 * Their points are counted in Stamina so nobody loses progress.
 */
export const LEGACY_STAMINA_KEYS = ['endurance', 'agility'] as const;

/** Turns whatever Firestore returned (missing on old profiles, old stat names) into a complete Stats object. */
export function normalizeStats(raw: unknown): Stats {
  const src = (raw ?? {}) as Record<string, unknown>;
  const read = (key: string) => {
    const value = src[key];
    return typeof value === 'number' && Number.isFinite(value) ? Math.max(0, value) : 0;
  };
  const stats = { ...EMPTY_STATS };
  for (const key of STAT_KEYS) stats[key] = read(key);
  for (const key of LEGACY_STAMINA_KEYS) stats.stamina += read(key);
  return stats;
}

/** Same as normalizeStats, for the points of one quest: keeps only the stats it trains. */
export function normalizeStatGains(raw: unknown): StatGains | undefined {
  if (raw == null || typeof raw !== 'object') return undefined;
  const stats = normalizeStats(raw);
  const gains: StatGains = {};
  for (const key of STAT_KEYS) if (stats[key] > 0) gains[key] = stats[key];
  return gains;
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
