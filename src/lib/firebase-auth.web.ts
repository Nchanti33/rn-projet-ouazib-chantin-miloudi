import type { FirebaseApp } from 'firebase/app';
import { getAuth, type Auth } from 'firebase/auth';

/** Web: getAuth already persists the session in the browser (IndexedDB). */
export function createAuth(app: FirebaseApp): Auth {
  return getAuth(app);
}
