import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  orderBy,
  query,
  updateDoc,
  where,
} from 'firebase/firestore';
import { db } from '@/lib/firebase';
import type { Completion } from '@/models/completion';

const COL = 'completions';

export async function logCompletion(data: Omit<Completion, 'id'>): Promise<Completion> {
  const ref = await addDoc(collection(db, COL), data);
  return { id: ref.id, ...data };
}

export async function fetchAllCompletions(): Promise<Completion[]> {
  const q = query(collection(db, COL), orderBy('completedAt', 'desc'));
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }) as Completion);
}

export async function fetchUserCompletions(userId: string): Promise<Completion[]> {
  const q = query(collection(db, COL), where('userId', '==', userId), orderBy('completedAt', 'desc'));
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }) as Completion);
}

export async function updateCompletion(id: string, data: Partial<Omit<Completion, 'id'>>): Promise<void> {
  await updateDoc(doc(db, COL, id), data);
}

export async function deleteCompletion(id: string): Promise<void> {
  await deleteDoc(doc(db, COL, id));
}
