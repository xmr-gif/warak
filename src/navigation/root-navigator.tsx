import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { DarkTheme, type LinkingOptions, type Theme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import { InterestsScreen } from '@/screens/auth/interests-screen';
import { LoginScreen } from '@/screens/auth/login-screen';
import { RegisterScreen } from '@/screens/auth/register-screen';
import { WelcomeScreen } from '@/screens/auth/welcome-screen';
import { BookDetailScreen } from '@/screens/book-detail/book-detail-screen';
import { ClubChatScreen } from '@/screens/club-chat/club-chat-screen';
import { ClubDetailScreen } from '@/screens/club-detail/club-detail-screen';
import { ClubsScreen } from '@/screens/clubs/clubs-screen';
import { ExplorerScreen } from '@/screens/explorer/explorer-screen';
import { HomeScreen } from '@/screens/home/home-screen';
import { MessagesScreen } from '@/screens/messages/messages-screen';
import { NewPostModal } from '@/screens/new-post/new-post-modal';
import { NotificationsScreen } from '@/screens/notifications/notifications-screen';
import { ProfileScreen } from '@/screens/profile/profile-screen';
import { ReaderProfileScreen } from '@/screens/reader-profile/reader-profile-screen';
import { ReviewScreen } from '@/screens/review/review-screen';
import { ScreenLayout } from '@/layout';
import { colors } from '@/theme';
import { TabBar } from './tab-bar';
import type { RootStackParamList, TabParamList } from './types';

const Stack = createNativeStackNavigator<RootStackParamList>();
const Tabs = createBottomTabNavigator<TabParamList>();

function TabsNavigator() {
  return (
    <Tabs.Navigator
      tabBar={(props) => <TabBar {...props} />}
      screenOptions={{
        headerShown: false,
        sceneStyle: { backgroundColor: colors.bg },
        animation: 'fade',
      }}
    >
      <Tabs.Screen name="Accueil" component={HomeScreen} />
      <Tabs.Screen name="Messages" component={MessagesScreen} />
      <Tabs.Screen name="Clubs" component={ClubsScreen} />
      <Tabs.Screen name="Notifications" component={NotificationsScreen} />
    </Tabs.Navigator>
  );
}

/**
 * RootNavigator
 * Navigation principale de Warak (React Navigation pile + onglets)
 * Comprend le parcours d'authentification (Welcome, Login, Register, Interests)
 * et le flux complet de l'application (pages 1 à 15 du PDF).
 */
export function RootNavigator() {
  return (
    <Stack.Navigator
      initialRouteName="Welcome"
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: colors.bg },
        animation: 'ios_from_right',
        animationDuration: 260,
        gestureEnabled: true,
        fullScreenGestureEnabled: true,
      }}
    >
      {/* Parcours d'authentification et onboarding (pages 2 à 5 du PDF) */}
      <Stack.Screen name="Welcome" component={WelcomeScreen} />
      <Stack.Screen name="Login" component={LoginScreen} />
      <Stack.Screen name="Register" component={RegisterScreen} />
      <Stack.Screen name="Interests" component={InterestsScreen} />

      {/* Application principale avec onglets (pages 6, 7, 11, 15 du PDF) */}
      <Stack.Screen name="Tabs" component={TabsNavigator} options={{ animation: 'fade' }} />

      {/* Écrans de détails et modales (pages 8, 9, 10, 12, 13, 14 du PDF) */}
      <Stack.Screen name="Explorer" component={ExplorerScreen} />
      <Stack.Screen name="ClubDetail" component={ClubDetailScreen} />
      <Stack.Screen name="ClubChat" component={ClubChatScreen} />
      <Stack.Screen name="Profil" component={ProfileScreen} />
      <Stack.Screen name="Lecteur" component={ReaderProfileScreen} />
      <Stack.Screen
        name="NouvellePublication"
        component={NewPostModal}
        options={{ presentation: 'modal', animation: 'slide_from_bottom' }}
      />
      <Stack.Screen name="Livre" component={BookDetailScreen} />
      <Stack.Screen name="Avis" component={ReviewScreen} />
      <Stack.Screen name="LayoutPreview" component={ScreenLayout} />
    </Stack.Navigator>
  );
}

/** Thème de navigation aligné sur le fond de l'app (pas de flash blanc entre deux écrans). */
export const navigationTheme: Theme = {
  ...DarkTheme,
  colors: {
    ...DarkTheme.colors,
    background: colors.bg,
    card: colors.bg,
    primary: colors.lavender,
    text: colors.ink,
    border: colors.line,
    notification: colors.like,
  },
};

/** Configuration des routes web / deep linking */
export const linking: LinkingOptions<RootStackParamList> = {
  prefixes: [],
  config: {
    screens: {
      Welcome: 'bienvenue',
      Login: 'connexion',
      Register: 'inscription',
      Interests: 'interets',
      Tabs: {
        screens: {
          Accueil: '',
          Messages: 'messages',
          Clubs: 'clubs',
          Notifications: 'notifications',
        },
      },
      Explorer: 'explorer',
      ClubDetail: 'clubs/:clubId',
      ClubChat: 'clubs/:clubId/discussion',
      Profil: 'profil',
      Lecteur: 'lecteurs/:personId',
      NouvellePublication: 'publier',
      Livre: 'livres/:bookId',
      Avis: 'avis',
      LayoutPreview: 'layout',
    },
  },
};
