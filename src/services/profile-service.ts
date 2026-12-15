import {
  collection,
  deleteDoc,
  deleteField,
  doc,
  getDoc,
  getDocs,
  increment,
  limit,
  orderBy,
  query,
  setDoc,
  updateDoc,
  type DocumentData,
} from 'firebase/firestore';
import { db } from '@/lib/firebase';
import type { UserProfile } from '@/models/user-profile';
import { LEGACY_STAMINA_KEYS, STAT_KEYS, normalizeStats, type StatGains } from '@/models/stats';

const COL = 'profiles';

function toProfile(id: string, data: DocumentData): UserProfile {
  return {
    id,
    username: data.username ?? 'Anonymous',
    totalXp: typeof data.totalXp === 'number' ? data.totalXp : 0,
    stats: normalizeStats(data.stats),
    bio: data.bio,
    createdAt: data.createdAt ?? new Date(0).toISOString(),
  };
}

export async function createProfile(uid: string, data: Omit<UserProfile, 'id'>): Promise<UserProfile> {
  await setDoc(doc(db, COL, uid), data);
  return { id: uid, ...data };
}

export async function fetchProfile(uid: string): Promise<UserProfile | null> {
  const ref = doc(db, COL, uid);
  const snap = await getDoc(ref);
  if (!snap.exists()) return null;
  const data = snap.data();
  // Older profiles stored the email, which every signed-in user can read: strip it
  if ('email' in data) {
    updateDoc(ref, { email: deleteField() }).catch(() => {});
  }
  const profile = toProfile(snap.id, data);
  // Stats from before the rework (agility / endurance): fold them into Stamina
  const oldStats = (data.stats ?? {}) as Record<string, unknown>;
  if (LEGACY_STAMINA_KEYS.some((key) => key in oldStats)) {
    const updates: Record<string, unknown> = { 'stats.stamina': profile.stats.stamina };
    for (const key of LEGACY_STAMINA_KEYS) updates[`stats.${key}`] = deleteField();
    await updateDoc(ref, updates).catch(() => {});
  }
  return profile;
}

export async function updateProfile(uid: string, data: Partial<Omit<UserProfile, 'id'>>): Promise<void> {
  await updateDoc(doc(db, COL, uid), data);
}

export async function deleteProfile(uid: string): Promise<void> {
  await deleteDoc(doc(db, COL, uid));
}

/** Top players by total XP. */
export async function fetchLeaderboard(max = 50): Promise<UserProfile[]> {
  const q = query(collection(db, COL), orderBy('totalXp', 'desc'), limit(max));
  const snap = await getDocs(q);
  return snap.docs.map((d) => toProfile(d.id, d.data()));
}

export type RewardDelta = { xp: number; stats?: StatGains };

/**
 * Adds (sign = 1) or removes (sign = -1) the XP and stat points of a quest.
 * Uses atomic increments, but never lets a value go below zero.
 */
export async function applyRewards(uid: string, reward: RewardDelta, sign: 1 | -1): Promise<void> {
  const ref = doc(db, COL, uid);
  const snap = await getDoc(ref);
  if (!snap.exists()) return;
  const current = toProfile(snap.id, snap.data());

  const change = (value: number, delta: number) =>
    value + delta < 0 ? 0 : increment(delta);

  const updates: Record<string, unknown> = {
    totalXp: change(current.totalXp, sign * reward.xp),
  };
  for (const key of STAT_KEYS) {
    const delta = sign * (reward.stats?.[key] ?? 0);
    if (delta !== 0) updates[`stats.${key}`] = change(current.stats[key], delta);
  }
  await updateDoc(ref, updates);
}
