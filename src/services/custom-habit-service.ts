import {
  addDoc,
  collection,
  deleteDoc,
  deleteField,
  doc,
  getDoc,
  getDocs,
  query,
  updateDoc,
  where,
} from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { XP_BY_DIFFICULTY, type Habit, type HabitInput } from '@/models/habit';
import { getCustomStatGains } from '@/models/rewards';

const COL = 'customHabits';

type CustomHabitDoc = {
  userId: string;
  name: string;
  description: string;
  category: Habit['category'];
  difficulty: Habit['difficulty'];
  xpReward: number;
  duration?: number;
  createdAt: string;
  updatedAt: string;
};

function toHabit(id: string, data: Partial<CustomHabitDoc>): Habit {
  const difficulty = data.difficulty ?? 'medium';
  const category = data.category ?? 'lifestyle';
  return {
    id,
    ownerId: data.userId,
    name: data.name ?? 'Untitled quest',
    description: data.description ?? '',
    category,
    difficulty,
    xpReward: data.xpReward ?? XP_BY_DIFFICULTY[difficulty],
    // Computed, not stored: changing the category / difficulty updates them automatically
    statGains: getCustomStatGains(category, difficulty),
    duration: data.duration,
  };
}

/** Firestore rejects `undefined` values: build the payload without them. */
function toPayload(input: HabitInput) {
  const payload: Omit<CustomHabitDoc, 'userId' | 'createdAt' | 'updatedAt'> = {
    name: input.name.trim(),
    description: input.description.trim(),
    category: input.category,
    difficulty: input.difficulty,
    xpReward: XP_BY_DIFFICULTY[input.difficulty],
  };
  if (input.duration != null) payload.duration = input.duration;
  return payload;
}

// CREATE
export async function createCustomHabit(userId: string, input: HabitInput): Promise<Habit> {
  const now = new Date().toISOString();
  const data: CustomHabitDoc = { ...toPayload(input), userId, createdAt: now, updatedAt: now };
  const ref = await addDoc(collection(db, COL), data);
  return toHabit(ref.id, data);
}

// READ — all habits of the signed-in user
export async function fetchUserCustomHabits(userId: string): Promise<Habit[]> {
  const q = query(collection(db, COL), where('userId', '==', userId));
  const snap = await getDocs(q);
  return snap.docs
    .map((d) => ({ habit: toHabit(d.id, d.data()), createdAt: (d.data().createdAt as string) ?? '' }))
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .map((x) => x.habit);
}

// READ — one habit
export async function fetchCustomHabit(id: string): Promise<Habit | undefined> {
  const snap = await getDoc(doc(db, COL, id));
  if (!snap.exists()) return undefined;
  return toHabit(snap.id, snap.data());
}

// UPDATE
export async function updateCustomHabit(id: string, input: HabitInput): Promise<void> {
  const data: Record<string, unknown> = { ...toPayload(input), updatedAt: new Date().toISOString() };
  // Removing the duration in the form must remove it from the document too
  if (input.duration == null) data.duration = deleteField();
  await updateDoc(doc(db, COL, id), data);
}

// DELETE
export async function deleteCustomHabit(id: string): Promise<void> {
  await deleteDoc(doc(db, COL, id));
}
