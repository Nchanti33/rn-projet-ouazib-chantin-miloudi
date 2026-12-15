import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import type { User } from 'firebase/auth';
import { login, logout, onAuthChange, register } from '@/services/auth-service';
import { createProfile } from '@/services/profile-service';
import { EMPTY_STATS } from '@/models/stats';
import { getErrorMessage } from '@/lib/errors';

type AuthState =
  | { status: 'loading' }
  | { status: 'guest' }
  | { status: 'authenticated'; user: User };

type FormState = { status: 'idle' } | { status: 'loading' } | { status: 'error'; message: string };

type AuthContextValue = {
  authState: AuthState;
  formState: FormState;
  /** Resolves to true when the sign-in succeeded. */
  signIn: (email: string, password: string) => Promise<boolean>;
  /** Resolves to true when the account was created. */
  signUp: (email: string, password: string, username: string) => Promise<boolean>;
  signOut: () => Promise<void>;
  clearError: () => void;
};

const AuthContext = createContext<AuthContextValue>({
  authState: { status: 'loading' },
  formState: { status: 'idle' },
  signIn: async () => false,
  signUp: async () => false,
  signOut: async () => {},
  clearError: () => {},
});

export function AuthProvider({ children }: { children: ReactNode }) {
  const [authState, setAuthState] = useState<AuthState>({ status: 'loading' });
  const [formState, setFormState] = useState<FormState>({ status: 'idle' });

  useEffect(() => {
    return onAuthChange((user) => {
      setAuthState(user ? { status: 'authenticated', user } : { status: 'guest' });
    });
  }, []);

  const signIn = useCallback(async (email: string, password: string) => {
    setFormState({ status: 'loading' });
    try {
      await login(email, password);
      setFormState({ status: 'idle' });
      return true;
    } catch (e) {
      setFormState({ status: 'error', message: getErrorMessage(e, 'Could not sign you in') });
      return false;
    }
  }, []);

  const signUp = useCallback(async (email: string, password: string, username: string) => {
    setFormState({ status: 'loading' });
    try {
      const user = await register(email, password);
      await createProfile(user.uid, {
        username,
        totalXp: 0,
        stats: { ...EMPTY_STATS },
        createdAt: new Date().toISOString(),
      });
      setFormState({ status: 'idle' });
      return true;
    } catch (e) {
      setFormState({ status: 'error', message: getErrorMessage(e, 'Could not create your account') });
      return false;
    }
  }, []);

  const signOut = useCallback(async () => {
    await logout();
  }, []);

  const clearError = useCallback(() => setFormState({ status: 'idle' }), []);

  return (
    <AuthContext.Provider value={{ authState, formState, signIn, signUp, signOut, clearError }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuthContext() {
  return useContext(AuthContext);
}
