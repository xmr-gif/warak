import { useEffect } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withTiming,
} from 'react-native-reanimated';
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
  const reducedMotion = useReducedMotion();

  const copyProgress = useSharedValue(reducedMotion ? 1 : 0);
  const actionsProgress = useSharedValue(reducedMotion ? 1 : 0);

  useEffect(() => {
    if (reducedMotion) return;
    const timing = { duration: 420, easing: Easing.out(Easing.cubic) };
    copyProgress.value = withDelay(180, withTiming(1, timing));
    actionsProgress.value = withDelay(280, withTiming(1, timing));
  }, [reducedMotion, copyProgress, actionsProgress]);

  const copyStyle = useAnimatedStyle(() => ({
    opacity: copyProgress.value,
    transform: [{ translateY: (1 - copyProgress.value) * 12 }],
  }));

  const actionsStyle = useAnimatedStyle(() => ({
    opacity: actionsProgress.value,
    transform: [{ translateY: (1 - actionsProgress.value) * 10 }],
  }));

  return (
    <Screen halo="top">
      <ScrollView
        contentContainerStyle={[
          styles.container,
          {
            paddingTop: Math.max(insets.top, 20),
            paddingBottom: Math.max(insets.bottom, 24),
          },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* En-tête de marque */}
        <View style={styles.topBar}>
          <BrandHeader size={28} />
        </View>

        {/* Vitrine éditoriale des 3 livres (sans inclinaison, symétrique) */}
        <BookShowcase />

        {/* Accroche sobre et directe */}
        <Animated.View style={[styles.textSection, copyStyle]}>
          <Text variant="display" style={styles.heroTitle}>
            {'Découvre.\nPartage.\nÉchange.'}
          </Text>
          <Text variant="body" color={colors.ink2} style={styles.heroSubtitle}>
            Des lectures choisies pour toi, des clubs vivants et des avis sans filtre.
          </Text>
        </Animated.View>

        {/* Boutons d'action (variants unifiés reactnativereusables) */}
        <Animated.View style={[styles.actions, actionsStyle]}>
          <Button
            variant="default"
            size="default"
            className="w-full"
            onPress={() => navigation.navigate('Register')}
            accessibilityLabel="Créer un compte"
          >
            <UIText>Créer mon compte</UIText>
          </Button>
          <Button
            variant="secondary"
            size="default"
            className="w-full"
            onPress={() => navigation.navigate('Login')}
            accessibilityLabel="Se connecter"
          >
            <UIText>J'ai déjà un compte</UIText>
          </Button>
        </Animated.View>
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
    marginTop: 4,
    marginBottom: 8,
  },
  textSection: {
    marginVertical: 12,
  },
  heroTitle: {
    fontSize: 40,
    lineHeight: 44,
    letterSpacing: -0.6,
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
