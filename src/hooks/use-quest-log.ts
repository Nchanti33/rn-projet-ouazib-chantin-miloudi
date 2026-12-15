import { useCallback, useMemo, useState } from 'react';
import { useFocusEffect } from 'expo-router';
import { useCompletionsContext } from '@/contexts/completions-context';
import {
  getCompletionStats,
  groupCompletionsByDate,
  type Completion,
} from '@/models/completion';
import { getErrorMessage } from '@/lib/errors';

/**
 * Controller of the Journal screen (Part C).
 * Reads the shared CompletionsContext, groups data with the model and exposes the CRUD actions.
 */
export function useQuestLog() {
  const { state, completions, refreshing, refresh, editNote, removeCompletion } =
    useCompletionsContext();
  const [actionError, setActionError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  // Re-fetch from Firestore every time the tab gains focus: a quest may have been
  // completed on the detail screen (or on another device) since the last visit.
  // The cleanup is empty because there is nothing to stop when the screen loses focus.
  useFocusEffect(
    useCallback(() => {
      refresh();
    }, [refresh])
  );

  const sections = useMemo(() => groupCompletionsByDate(completions), [completions]);
  const stats = useMemo(() => getCompletionStats(completions), [completions]);

  const run = useCallback(async (id: string, action: () => Promise<void>) => {
    setActionError(null);
    setBusyId(id);
    try {
      await action();
      return true;
    } catch (e) {
      setActionError(getErrorMessage(e, 'Could not update your journal'));
      return false;
    } finally {
      setBusyId(null);
    }
  }, []);

  const saveNote = useCallback(
    (id: string, note: string) => run(id, () => editNote(id, note)),
    [run, editNote]
  );

  const remove = useCallback(
    (completion: Completion) => run(completion.id, () => removeCompletion(completion)),
    [run, removeCompletion]
  );

  return { state, completions, sections, stats, refreshing, refresh, saveNote, remove, busyId, actionError };
}
