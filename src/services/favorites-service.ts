import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  query,
  updateDoc,
  where,
} from 'firebase/firestore';
import { db } from '@/lib/firebase';
import type { Favorite } from '@/models/favorite';
import type { HabitCategory } from '@/models/habit';

const COL = 'favorites';

type HabitRef = {
  id: string;
  name: string;
  category: HabitCategory;
  xpReward: number;
};

export async function addFavorite(userId: string, habit: HabitRef): Promise<Favorite> {
  const data = {
    userId,
    habitId: habit.id,
    habitName: habit.name,
    habitCategory: habit.category,
    xpReward: habit.xpReward,
    addedAt: new Date().toISOString(),
  };
  const ref = await addDoc(collection(db, COL), data);
  return { id: ref.id, ...data };
}

export async function fetchFavorites(userId: string): Promise<Favorite[]> {
  const q = query(collection(db, COL), where('userId', '==', userId));
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }) as Favorite);
}

export async function updateFavoriteNote(id: string, note: string): Promise<void> {
  await updateDoc(doc(db, COL, id), { note });
}

export async function removeFavorite(id: string): Promise<void> {
  await deleteDoc(doc(db, COL, id));
}
