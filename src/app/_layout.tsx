import { DarkTheme, ThemeProvider, Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';

import { AnimatedSplashOverlay } from '@/components/animated-icon';
import { CrashScreen } from '@/components/crash-screen';
import { AuthProvider } from '@/contexts/auth-context';
import { CompletionsProvider } from '@/contexts/completions-context';
import { CustomHabitsProvider } from '@/contexts/custom-habits-context';
import { FavoritesProvider } from '@/contexts/favorites-context';
import { OnboardingProvider } from '@/contexts/onboarding-context';

SplashScreen.preventAutoHideAsync();

// Keeps the tabs behind the quest sheet when a quest is opened directly from its URL
export const unstable_settings = { anchor: '(tabs)' };

// A screen that crashes while rendering shows our own screen (retry / back home), not a blank one
export const ErrorBoundary = CrashScreen;

// Every screen is dark: without this, the navigator flashes white between two screens in light mode
const theme = { ...DarkTheme, colors: { ...DarkTheme.colors, background: '#0A0A14' } };

export default function RootLayout() {
  return (
    <ThemeProvider value={theme}>
      <OnboardingProvider>
        <AuthProvider>
          <CompletionsProvider>
            <CustomHabitsProvider>
              <FavoritesProvider>
                <AnimatedSplashOverlay />
                <Stack screenOptions={{ headerShown: false }}>
                  <Stack.Screen name="(tabs)" />
                  <Stack.Screen name="onboarding" options={{ animation: 'fade' }} />
                  <Stack.Screen
                    name="habits/[id]"
                    options={{
                      // The sheet draws and animates itself (spring) over the previous screen,
                      // the same way on every platform: see components/bottom-sheet.tsx
                      presentation: 'transparentModal',
                      animation: 'none',
                      gestureEnabled: false,
                    }}
                  />
                  <Stack.Screen name="settings" />
                  {/* Unfolds from the "New" button by itself: see components/pop-screen.tsx */}
                  <Stack.Screen
                    name="habits/new"
                    options={{ presentation: 'transparentModal', animation: 'none' }}
                  />
                  {/* These can open above the quest sheet, so they must be modals too */}
                  <Stack.Screen name="habits/edit/[id]" options={{ presentation: 'modal' }} />
                  <Stack.Screen name="auth/login" options={{ presentation: 'modal' }} />
                  <Stack.Screen name="auth/register" options={{ presentation: 'modal' }} />
                  <Stack.Screen name="+not-found" />
                </Stack>
              </FavoritesProvider>
            </CustomHabitsProvider>
          </CompletionsProvider>
        </AuthProvider>
      </OnboardingProvider>
    </ThemeProvider>
  );
}
