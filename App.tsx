import './global.css';

import { useEffect } from 'react';
import { View } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { PortalHost } from '@rn-primitives/portal';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import * as SplashScreen from 'expo-splash-screen';
import { useFonts } from 'expo-font';
import { Spectral_500Medium, Spectral_600SemiBold } from '@expo-google-fonts/spectral';

import { ClubsProvider } from '@/data/clubs-store';
import { linking, navigationTheme, RootNavigator } from '@/navigation/root-navigator';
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
    <SafeAreaProvider style={{ backgroundColor: colors.bg }}>
      <ClubsProvider>
        <NavigationContainer theme={navigationTheme} linking={linking}>
          <StatusBar style="light" />
          <RootNavigator />
          <PortalHost />
        </NavigationContainer>
      </ClubsProvider>
    </SafeAreaProvider>
  );
}
