import { useCallback } from 'react';
import { useFocusEffect } from 'expo-router';
import { useCompletionsContext } from '@/contexts/completions-context';
import { groupCompletionsByDate } from '@/models/completion';
import type { CompletionSection } from '@/models/completion';

export function useLeaderboard(): { sections: CompletionSection[]; loading: boolean } {
  const { completions, loading, refresh } = useCompletionsContext();

  // Refresh completions every time this screen comes into focus (Part C requirement)
  useFocusEffect(
    useCallback(() => {
      refresh();
    }, [refresh])
  );

  const sections = groupCompletionsByDate(completions);
  return { sections, loading };
}
