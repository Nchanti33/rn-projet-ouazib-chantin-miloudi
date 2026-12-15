import { useCallback, useEffect, useState } from 'react';
import { useFocusEffect } from 'expo-router';
import { fetchLeaderboard } from '@/services/profile-service';
import type { UserProfile } from '@/models/user-profile';
import { getErrorMessage } from '@/lib/errors';

type LeaderboardState =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'success'; data: UserProfile[] };

export function useLeaderboard() {
  const [state, setState] = useState<LeaderboardState>({ status: 'loading' });
  const [refreshing, setRefreshing] = useState(false);
  const [reloadCount, setReloadCount] = useState(0);

  useEffect(() => {
    let cancelled = false;
    fetchLeaderboard()
      .then((data) => {
        if (!cancelled) setState({ status: 'success', data });
      })
      .catch((e) => {
        if (!cancelled) {
          setState({ status: 'error', message: getErrorMessage(e, 'Could not load the ranking') });
        }
      })
      .finally(() => {
        if (!cancelled) setRefreshing(false);
      });
    return () => {
      cancelled = true;
    };
  }, [reloadCount]);

  // Keep the ranking visible while refreshing
  const refresh = useCallback(() => {
    setRefreshing(true);
    setReloadCount((c) => c + 1);
  }, []);

  const reload = useCallback(() => {
    setState({ status: 'loading' });
    setReloadCount((c) => c + 1);
  }, []);

  // Scores change whenever someone completes a quest: re-fetch on focus
  useFocusEffect(
    useCallback(() => {
      refresh();
    }, [refresh])
  );

  return { state, refreshing, refresh, reload };
}
