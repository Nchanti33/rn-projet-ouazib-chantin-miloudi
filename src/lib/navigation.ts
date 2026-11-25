import { router } from 'expo-router';

/** Goes back when there is history, otherwise (page opened from its URL) goes home. */
export function goBack() {
  if (router.canGoBack()) router.back();
  else router.replace('/');
}
