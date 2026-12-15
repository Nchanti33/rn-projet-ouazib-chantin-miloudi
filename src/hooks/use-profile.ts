import { useCallback, useEffect, useState } from 'react';
import { fetchProfile, updateProfile, deleteProfile } from '@/services/profile-service';
import { useAuthContext } from '@/contexts/auth-context';
import type { UserProfile } from '@/models/user-profile';
import { getErrorMessage } from '@/lib/errors';

type ProfileState =
  | { status: 'loading' }
  | { status: 'guest' }
  | { status: 'notFound' }
  | { status: 'error'; message: string }
  | { status: 'success'; data: UserProfile };

export function useProfile() {
  const { authState } = useAuthContext();
  const [state, setState] = useState<ProfileState>({ status: 'loading' });
  const [reloadCount, setReloadCount] = useState(0);

  const userId = authState.status === 'authenticated' ? authState.user.uid : null;

  // Derived state: reset when auth status changes (setState-during-render pattern)
  const [prevAuthStatus, setPrevAuthStatus] = useState(authState.status);
  if (authState.status !== prevAuthStatus) {
    setPrevAuthStatus(authState.status);
    if (authState.status === 'guest') setState({ status: 'guest' });
    else if (authState.status === 'authenticated') setState({ status: 'loading' });
  }

  useEffect(() => {
    if (authState.status !== 'authenticated' || !userId) return;
    fetchProfile(userId)
      .then((data) => setState(data ? { status: 'success', data } : { status: 'notFound' }))
      .catch((e) =>
        setState({ status: 'error', message: getErrorMessage(e, 'Could not load your profile') })
      );
  }, [authState.status, userId, reloadCount]);

  const reload = useCallback(() => {
    setState({ status: 'loading' });
    setReloadCount((c) => c + 1);
  }, []);

  // Re-fetch without showing the loader (XP may have changed from the Journal or a quest)
  const refresh = useCallback(() => {
    setReloadCount((c) => c + 1);
  }, []);

  const update = useCallback(
    async (data: Partial<Omit<UserProfile, 'id'>>) => {
      if (!userId) return;
      await updateProfile(userId, data);
      setState((prev) =>
        prev.status === 'success' ? { ...prev, data: { ...prev.data, ...data } } : prev
      );
    },
    [userId]
  );

  const remove = useCallback(async () => {
    if (!userId) return;
    await deleteProfile(userId);
  }, [userId]);

  return { state, reload, refresh, update, remove };
}
