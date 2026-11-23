import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import type { User } from 'firebase/auth';
import { login, logout, onAuthChange, register } from '@/services/auth-service';
import { createProfile } from '@/services/profile-service';

type AuthState =
  | { status: 'loading' }
  | { status: 'guest' }
  | { status: 'authenticated'; user: User };

type FormState = { status: 'idle' } | { status: 'loading' } | { status: 'error'; message: string };

type AuthContextValue = {
  authState: AuthState;
  formState: FormState;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (email: string, password: string, username: string) => Promise<void>;
  signOut: () => Promise<void>;
  clearError: () => void;
};

const AuthContext = createContext<AuthContextValue>({
  authState: { status: 'loading' },
  formState: { status: 'idle' },
  signIn: async () => {},
  signUp: async () => {},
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
    } catch (e) {
      setFormState({ status: 'error', message: e instanceof Error ? e.message : 'Login failed' });
    }
  }, []);

  const signUp = useCallback(async (email: string, password: string, username: string) => {
    setFormState({ status: 'loading' });
    try {
      const user = await register(email, password);
      await createProfile(user.uid, {
        username,
        email,
        totalXp: 0,
        createdAt: new Date().toISOString(),
      });
      setFormState({ status: 'idle' });
    } catch (e) {
      setFormState({ status: 'error', message: e instanceof Error ? e.message : 'Registration failed' });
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
