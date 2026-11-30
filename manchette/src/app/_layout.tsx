import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect } from 'react';

import { loadFollows, useFollowsLoaded } from '@/data/follows';
import { detectSeason, loadSeason, useSeason } from '@/data/season';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { palette } from '@/theme';

void SplashScreen.preventAutoHideAsync().catch(() => {});

export default function RootLayout() {
  const scheme = useColorScheme();
  const c = scheme === 'dark' ? palette.dark : palette.light;
  const base = scheme === 'dark' ? DarkTheme : DefaultTheme;
  const loaded = useFollowsLoaded();
  const season = useSeason();

  useEffect(() => {
    void loadSeason().then(() => {
      void loadFollows();
      void detectSeason();
    });
  }, []);

  useEffect(() => {
    if (loaded) void SplashScreen.hideAsync().catch(() => {});
  }, [loaded]);

  return (
    <ThemeProvider
      value={{
        ...base,
        colors: { ...base.colors, primary: c.primary, background: c.bg, card: c.card, text: c.text, border: c.separator },
      }}>
      <Stack
        // Rebuilds the screens when the FFVB opens a new season.
        key={season}
        screenOptions={{
          headerBackButtonDisplayMode: 'minimal',
          headerTintColor: c.primary,
          headerTitleStyle: { color: c.text },
          headerStyle: { backgroundColor: c.bg },
          headerShadowVisible: false,
          contentStyle: { backgroundColor: c.bg },
        }}>
        <Stack.Screen name="(tabs)" options={{ headerShown: false, title: 'Accueil' }} />
        <Stack.Screen name="entite/[code]" options={{ title: '' }} />
        <Stack.Screen name="poule" options={{ title: '' }} />
        <Stack.Screen name="equipe" options={{ title: '' }} />
        <Stack.Screen name="semaine" options={{ title: 'Programme de la semaine' }} />
        <Stack.Screen name="club" options={{ title: 'Club' }} />
        <Stack.Screen name="a-propos" options={{ title: 'À propos', presentation: 'modal' }} />
      </Stack>
    </ThemeProvider>
  );
}
