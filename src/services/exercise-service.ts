import {
  toExerciseTemplate,
  type ExerciseTemplate,
  type WgerListResponse,
} from '@/models/exercise';

/** Public Wger API (free, no key): exercises used as quest templates. */
const BASE_URL = 'https://wger.de/api/v2';

/** Fetched once per app session: the exercise list doesn't change while the app is open. */
let cache: ExerciseTemplate[] | null = null;

export async function fetchExerciseTemplates(): Promise<ExerciseTemplate[]> {
  if (cache) return cache;
  const res = await fetch(`${BASE_URL}/exerciseinfo/?format=json&language=2&limit=40`);
  if (!res.ok) throw new Error(`Could not load the exercise library (${res.status})`);

  const data: WgerListResponse = await res.json();
  const templates = data.results
    .map(toExerciseTemplate)
    .filter((t): t is ExerciseTemplate => t !== null);
  cache = templates;
  return templates;
}
