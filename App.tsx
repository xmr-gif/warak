import './global.css';

import { useEffect } from 'react';
import { View } from 'react-native';
import { DarkTheme, DefaultTheme, NavigationContainer } from '@react-navigation/native';
import { PortalHost } from '@rn-primitives/portal';
import { KeyboardProvider } from 'react-native-keyboard-controller';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import * as SplashScreen from 'expo-splash-screen';
import { useFonts } from 'expo-font';
import { Spectral_500Medium, Spectral_600SemiBold } from '@expo-google-fonts/spectral';

import { ClubsProvider } from '@/data/clubs-store';
import { PassagesProvider } from '@/data/passages-store';
import { ProfileProvider } from '@/data/profile-store';
import { ReviewsProvider } from '@/data/reviews-store';
import { ThemeProvider, useAppTheme } from '@/data/theme-store';
import { linking, RootNavigator } from '@/navigation/root-navigator';
import { colors } from '@/theme';

SplashScreen.preventAutoHideAsync().catch(() => {});

/** Point d'entrée : polices, zone sûre, état des clubs, portails et navigation (onglets + pile). */
export default function App() {
  const [fontsLoaded, fontError] = useFonts({
    Spectral_500Medium,
    Spectral_600SemiBold,
  });
  const ready = fontsLoaded || fontError != null;

  useEffect(() => {
    if (ready) SplashScreen.hideAsync().catch(() => {});
  }, [ready]);

  if (!ready) return <View style={{ flex: 1, backgroundColor: colors.bg }} />;

  return (
    <KeyboardProvider>
      <ThemeProvider>
        <ProfileProvider>
          <ClubsProvider>
            <PassagesProvider>
              <ReviewsProvider>
                <AppShell />
              </ReviewsProvider>
            </PassagesProvider>
          </ClubsProvider>
        </ProfileProvider>
      </ThemeProvider>
    </KeyboardProvider>
  );
}

function AppShell() {
  const { mode, palette } = useAppTheme();
  const baseTheme = mode === 'dark' ? DarkTheme : DefaultTheme;
  const navTheme = {
    ...baseTheme,
    colors: {
      ...baseTheme.colors,
      background: palette.bg,
      card: palette.bg,
      primary: palette.lavender,
      text: palette.ink,
      border: palette.line,
      notification: colors.like,
    },
  };

  return (
    <SafeAreaProvider style={{ backgroundColor: palette.bg }}>
      <NavigationContainer theme={navTheme} linking={linking}>
        <StatusBar style={mode === 'dark' ? 'light' : 'dark'} />
        <RootNavigator />
        <PortalHost />
      </NavigationContainer>
    </SafeAreaProvider>
  );
}
