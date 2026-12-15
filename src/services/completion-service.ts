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
import { normalizeStatGains } from '@/models/stats';
import { sortCompletions, type Completion, type NewCompletion } from '@/models/completion';

const COL = 'completions';

type CompletionDoc = Omit<Completion, 'id'>;

function toCompletion(id: string, data: Partial<CompletionDoc>): Completion {
  return {
    id,
    userId: data.userId ?? '',
    username: data.username ?? 'Anonymous',
    habitId: data.habitId ?? '',
    habitName: data.habitName ?? 'Unknown quest',
    habitCategory: data.habitCategory ?? 'strength',
    xpEarned: data.xpEarned ?? 0,
    statGains: normalizeStatGains(data.statGains),
    completedAt: data.completedAt ?? new Date(0).toISOString(),
    note: data.note,
  };
}

// CREATE
export async function logCompletion(data: NewCompletion): Promise<Completion> {
  const payload: CompletionDoc = { ...data };
  if (payload.note === undefined) delete payload.note;
  if (payload.statGains === undefined) delete payload.statGains;
  const ref = await addDoc(collection(db, COL), payload);
  return { id: ref.id, ...data };
}

// READ — only the signed-in user's completions
export async function fetchUserCompletions(userId: string): Promise<Completion[]> {
  const q = query(collection(db, COL), where('userId', '==', userId));
  const snap = await getDocs(q);
  return sortCompletions(snap.docs.map((d) => toCompletion(d.id, d.data() as Partial<CompletionDoc>)));
}

// UPDATE
export async function updateCompletion(
  id: string,
  data: Partial<Pick<Completion, 'note'>>
): Promise<void> {
  await updateDoc(doc(db, COL, id), data);
}

// DELETE
export async function deleteCompletion(id: string): Promise<void> {
  await deleteDoc(doc(db, COL, id));
}
