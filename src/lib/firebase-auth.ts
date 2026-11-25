import type { FirebaseApp } from 'firebase/app';
import ReactNativeAsyncStorage from '@react-native-async-storage/async-storage';
import { getAuth, initializeAuth, type Auth } from 'firebase/auth';
// Exported only by Firebase's React Native build (used by Metro on iOS/Android);
// TypeScript resolves the web typings, which don't declare it.
// @ts-expect-error -- see above
import { getReactNativePersistence } from 'firebase/auth';

/** Native (iOS / Android): keep the session in AsyncStorage so the user stays signed in. */
export function createAuth(app: FirebaseApp): Auth {
  try {
    return initializeAuth(app, {
      persistence: getReactNativePersistence(ReactNativeAsyncStorage),
    });
  } catch {
    // Already initialized (e.g. after a Fast Refresh)
    return getAuth(app);
  }
}
