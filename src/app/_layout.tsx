import { DarkTheme, ThemeProvider, Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { Platform } from 'react-native';

import { AnimatedSplashOverlay } from '@/components/animated-icon';
import { AuthProvider } from '@/contexts/auth-context';
import { CompletionsProvider } from '@/contexts/completions-context';
import { CustomHabitsProvider } from '@/contexts/custom-habits-context';
import { FavoritesProvider } from '@/contexts/favorites-context';
import { OnboardingProvider } from '@/contexts/onboarding-context';

SplashScreen.preventAutoHideAsync();

// Keeps the tabs behind the quest sheet when a quest is opened directly from its URL
export const unstable_settings = { anchor: '(tabs)' };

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
                      // Native bottom sheet; the web draws its own over the previous screen
                      presentation: Platform.OS === 'web' ? 'transparentModal' : 'formSheet',
                      animation: Platform.OS === 'web' ? 'none' : undefined,
                      sheetAllowedDetents: [0.75, 1],
                      sheetGrabberVisible: true,
                      sheetCornerRadius: 24,
                    }}
                  />
                  <Stack.Screen name="settings" />
                  <Stack.Screen name="habits/new" />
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
