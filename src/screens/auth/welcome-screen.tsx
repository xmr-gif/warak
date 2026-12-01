import { ScrollView, StyleSheet, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BookShowcase } from '@/components/book-showcase';
import { BrandHeader } from '@/components/brand-header';
import { Screen } from '@/components/halo';
import { Text } from '@/components/text';
import { Button } from '@/components/ui/button';
import { Text as UIText } from '@/components/ui/text';
import type { RootStackParamList } from '@/navigation/types';
import { colors, layout } from '@/theme';

export function WelcomeScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const insets = useSafeAreaInsets();

  return (
    <Screen halo="top">
      <ScrollView
        contentContainerStyle={[
          styles.container,
          { paddingTop: Math.max(insets.top, 16), paddingBottom: Math.max(insets.bottom, 24) },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* En-tête de marque */}
        <View style={styles.topBar}>
          <BrandHeader size={28} />
        </View>

        {/* Vitrine des 3 livres avec étagement 3D */}
        <BookShowcase />

        {/* Accroche */}
        <View style={styles.textSection}>
          <Text variant="display" style={styles.heroTitle}>
            {'Découvre.\nPartage.\nÉchange.'}
          </Text>
          <Text variant="body" color={colors.ink2} style={styles.heroSubtitle}>
            {"Trouve ta prochaine lecture selon tes centres d'intérêt et rejoins une communauté de lecteurs passionnés."}
          </Text>
        </View>

        {/* Boutons d'action (variants unifiés reactnativereusables) */}
        <View style={styles.actions}>
          <Button
            variant="default"
            size="default"
            onPress={() => navigation.navigate('Register')}
            accessibilityLabel="Créer un compte"
          >
            <UIText>Créer mon compte</UIText>
          </Button>
          <Button
            variant="secondary"
            size="default"
            onPress={() => navigation.navigate('Login')}
            accessibilityLabel="Se connecter"
          >
            <UIText>J'ai déjà un compte</UIText>
          </Button>
        </View>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    justifyContent: 'space-between',
    paddingHorizontal: layout.screenMargin,
  },
  topBar: {
    alignItems: 'center',
    marginVertical: 12,
  },
  textSection: {
    marginVertical: 8,
  },
  heroTitle: {
    fontSize: 38,
    lineHeight: 42,
  },
  heroSubtitle: {
    marginTop: 12,
    lineHeight: 22,
  },
  actions: {
    gap: 12,
    marginTop: 16,
  },
});
