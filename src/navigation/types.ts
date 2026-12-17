import type { NavigatorScreenParams } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

/** Onglets de la barre du bas (le « + » central ouvre une modale, ce n'est pas un onglet). */
export type TabParamList = {
  Accueil: undefined;
  Messages: undefined;
  Clubs: undefined;
  Notifications: undefined;
};

export type RootStackParamList = {
  // Écrans d'authentification et onboarding (pages 2 à 5 du PDF)
  Welcome: undefined;
  Login: undefined;
  Register: undefined;
  Interests: undefined;

  // Application principale (pages 6 à 15 du PDF)
  Tabs: NavigatorScreenParams<TabParamList> | undefined;
  Explorer: undefined;
  ClubDetail: { clubId: string };
  ClubChat: { clubId: string };
  Profil: undefined;
  Lecteur: { personId: string };
  NouvellePublication: { bookId?: string } | undefined;
  Livre: { bookId?: string };
  Avis: { bookId?: string; reviewId?: string } | undefined;
  LayoutPreview: undefined;
};

export type RootScreenProps<T extends keyof RootStackParamList> = NativeStackScreenProps<RootStackParamList, T>;

declare global {
  // Rend `useNavigation()` typé partout dans l'app.
  namespace ReactNavigation {
    // eslint-disable-next-line @typescript-eslint/no-empty-object-type
    interface RootParamList extends RootStackParamList {}
  }
}
