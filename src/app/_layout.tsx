import { DarkTheme, DefaultTheme, ThemeProvider, Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useColorScheme } from 'react-native';

import { AnimatedSplashOverlay } from '@/components/animated-icon';
import { AuthProvider } from '@/contexts/auth-context';
import { CompletionsProvider } from '@/contexts/completions-context';
import { CustomHabitsProvider } from '@/contexts/custom-habits-context';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const colorScheme = useColorScheme();
  return (
    <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
      <AuthProvider>
        <CompletionsProvider>
          <CustomHabitsProvider>
            <AnimatedSplashOverlay />
            <Stack screenOptions={{ headerShown: false }}>
              <Stack.Screen name="(tabs)" />
              <Stack.Screen name="habits/[id]" />
              <Stack.Screen name="habits/new" />
              <Stack.Screen name="habits/edit/[id]" />
              <Stack.Screen name="auth/login" />
              <Stack.Screen name="auth/register" />
              <Stack.Screen name="+not-found" />
            </Stack>
          </CustomHabitsProvider>
        </CompletionsProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}
