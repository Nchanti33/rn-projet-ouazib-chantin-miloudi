import { useCallback, useEffect, useState } from 'react';
import { getErrorMessage } from '@/lib/errors';
import type { ExerciseTemplate } from '@/models/exercise';
import { fetchExerciseTemplates } from '@/services/exercise-service';

type ExerciseTemplatesState =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'success'; data: ExerciseTemplate[] };

/** Exercise templates from the Wger API, with loading / error states and a retry. */
export function useExerciseTemplates() {
  const [state, setState] = useState<ExerciseTemplatesState>({ status: 'loading' });
  const [reloadCount, setReloadCount] = useState(0);

  useEffect(() => {
    let cancelled = false;
    fetchExerciseTemplates()
      .then((data) => {
        if (!cancelled) setState({ status: 'success', data });
      })
      .catch((e) => {
        if (!cancelled) {
          setState({ status: 'error', message: getErrorMessage(e, 'Could not load the exercise library') });
        }
      });
    return () => {
      cancelled = true;
    };
  }, [reloadCount]);

  const reload = useCallback(() => {
    setState({ status: 'loading' });
    setReloadCount((c) => c + 1);
  }, []);

  return { state, reload };
}
