import { deleteDoc, doc, getDoc, increment, setDoc, updateDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import type { UserProfile } from '@/models/user-profile';

const COL = 'profiles';

export async function createProfile(uid: string, data: Omit<UserProfile, 'id'>): Promise<UserProfile> {
  await setDoc(doc(db, COL, uid), data);
  return { id: uid, ...data };
}

export async function fetchProfile(uid: string): Promise<UserProfile | null> {
  const snap = await getDoc(doc(db, COL, uid));
  if (!snap.exists()) return null;
  return { id: snap.id, ...snap.data() } as UserProfile;
}

export async function updateProfile(uid: string, data: Partial<Omit<UserProfile, 'id'>>): Promise<void> {
  await updateDoc(doc(db, COL, uid), data);
}

export async function deleteProfile(uid: string): Promise<void> {
  await deleteDoc(doc(db, COL, uid));
}

export async function incrementProfileXp(uid: string, delta: number): Promise<void> {
  const ref = doc(db, COL, uid);
  const snap = await getDoc(ref);
  if (!snap.exists()) return;
  const current = (snap.data().totalXp as number | undefined) ?? 0;
  // Never let the XP go below zero
  await updateDoc(ref, { totalXp: delta < 0 && current + delta < 0 ? 0 : increment(delta) });
}
