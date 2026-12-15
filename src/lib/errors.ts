/**
 * Turns any error into a sentence the user can understand. Firebase errors carry a `code`
 * (e.g. `auth/wrong-password`, `permission-denied`): we map the common ones, and never show
 * Firebase's own technical text. Errors thrown by the app itself keep their message.
 */

const FIREBASE_MESSAGES: Record<string, string> = {
  // Auth
  'auth/invalid-credential': 'Wrong email or password.',
  'auth/wrong-password': 'Wrong email or password.',
  'auth/user-not-found': 'No account uses this email.',
  'auth/invalid-email': 'This email address is not valid.',
  'auth/missing-password': 'Please enter your password.',
  'auth/email-already-in-use': 'An account already uses this email. Try signing in instead.',
  'auth/weak-password': 'Your password is too weak: use at least 6 characters.',
  'auth/too-many-requests': 'Too many attempts. Wait a few minutes, then try again.',
  'auth/user-disabled': 'This account has been disabled.',
  'auth/requires-recent-login': 'For your security, sign in again, then retry.',
  'auth/network-request-failed': 'No internet connection. Check your network and try again.',
  // Firestore
  'permission-denied': "You don't have access to this. Try signing out and in again.",
  unauthenticated: 'Your session has expired. Please sign in again.',
  unavailable: 'The server cannot be reached. Check your connection and try again.',
  'deadline-exceeded': 'The server took too long to answer. Please try again.',
  'resource-exhausted': 'Too many requests right now. Please try again in a moment.',
  'not-found': 'This item no longer exists.',
  'already-exists': 'This item already exists.',
  cancelled: 'The request was cancelled. Please try again.',
};

const FALLBACK = 'Something went wrong. Please try again.';

function getCode(e: unknown): string | undefined {
  if (typeof e !== 'object' || e === null || !('code' in e)) return undefined;
  const { code } = e as { code: unknown };
  // The Firestore web SDK sometimes prefixes its codes: "firestore/permission-denied"
  return typeof code === 'string' ? code.replace(/^firestore\//, '') : undefined;
}

/** A message for the user. `fallback` says what failed when the error is unknown. */
export function getErrorMessage(e: unknown, fallback = FALLBACK): string {
  const code = getCode(e);
  if (code) return FIREBASE_MESSAGES[code] ?? fallback;
  if (e instanceof TypeError && /network|fetch/i.test(e.message)) {
    return FIREBASE_MESSAGES['auth/network-request-failed'];
  }
  if (e instanceof Error && e.message) return e.message;
  return fallback;
}
