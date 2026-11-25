import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { ChevronLeft, Eye, EyeOff, Lock, Mail } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '@/components/button';
import { GoogleButton } from '@/components/google-button';
import { Screen } from '@/components/halo';
import { IconButton } from '@/components/icon-button';
import { Text } from '@/components/text';
import { TextField } from '@/components/text-field';
import type { RootStackParamList } from '@/navigation/types';
import { colors, fonts, layout } from '@/theme';

export function LoginScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const insets = useSafeAreaInsets();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleLogin = () => {
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      navigation.navigate('Tabs');
    }, 400);
  };

  return (
    <Screen halo="top">
      <ScrollView
        contentContainerStyle={[
          styles.container,
          { paddingTop: Math.max(insets.top, 16), paddingBottom: Math.max(insets.bottom, 24) },
        ]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* Bouton retour */}
        <View style={styles.headerRow}>
          <IconButton
            icon={ChevronLeft}
            variant="surface"
            iconSize={22}
            accessibilityLabel="Retour"
            onPress={() => (navigation.canGoBack() ? navigation.goBack() : navigation.navigate('Welcome'))}
          />
        </View>

        {/* Titre & sous-titre */}
        <View style={styles.titleSection}>
          <Text variant="title" style={styles.title}>
            {'Bon retour parmi\nnous'}
          </Text>
          <Text variant="body" color={colors.ink2} style={styles.subtitle}>
            Retrouve tes lectures, tes clubs et ta communauté de lecteurs.
          </Text>
        </View>

        {/* Formulaire */}
        <View style={styles.form}>
          <View style={styles.inputGroup}>
            <Text variant="label" weight="medium" color={colors.ink}>
              Adresse e-mail
            </Text>
            <TextField
              icon={Mail}
              value={email}
              onChangeText={setEmail}
              placeholder="prenom@exemple.com"
              keyboardType="email-address"
              autoCapitalize="none"
              autoComplete="email"
            />
          </View>

          <View style={styles.inputGroup}>
            <Text variant="label" weight="medium" color={colors.ink}>
              Mot de passe
            </Text>
            <View style={styles.passwordWrapper}>
              <TextField
                icon={Lock}
                value={password}
                onChangeText={setPassword}
                placeholder="Ton mot de passe"
                secureTextEntry={!showPassword}
                autoCapitalize="none"
              />
              <Pressable
                onPress={() => setShowPassword((prev) => !prev)}
                accessibilityRole="button"
                accessibilityLabel={showPassword ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
                style={styles.eyeButton}
                hitSlop={10}
              >
                {showPassword ? <EyeOff size={18} color={colors.ink3} /> : <Eye size={18} color={colors.ink3} />}
              </Pressable>
            </View>
          </View>

          <Pressable
            style={styles.forgotButton}
            accessibilityRole="button"
            accessibilityLabel="Mot de passe oublié"
          >
            <Text variant="caption" weight="medium" color={colors.ink2}>
              Mot de passe oublié ?
            </Text>
          </Pressable>

          <Button
            title="Se connecter"
            loading={loading}
            onPress={handleLogin}
            accessibilityLabel="Se connecter"
            style={styles.submitButton}
          />
        </View>

        {/* Séparateur « ou » */}
        <View style={styles.dividerRow}>
          <View style={styles.dividerLine} />
          <Text variant="caption" color={colors.ink3}>
            ou
          </Text>
          <View style={styles.dividerLine} />
        </View>

        {/* Bouton Google */}
        <GoogleButton
          label="Continuer avec Google"
          onPress={() => navigation.navigate('Tabs')}
        />

        {/* Lien bas de page */}
        <View style={styles.footerRow}>
          <Text variant="bodySm" color={colors.ink2}>
            {'Pas encore de compte ? '}
          </Text>
          <Pressable onPress={() => navigation.navigate('Register')}>
            <Text variant="bodySm" weight="semibold" color={colors.ink}>
              Créer un compte
            </Text>
          </Pressable>
        </View>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: layout.screenMargin,
  },
  headerRow: {
    marginBottom: 16,
  },
  titleSection: {
    marginBottom: 28,
  },
  title: {
    lineHeight: 36,
  },
  subtitle: {
    marginTop: 10,
    lineHeight: 22,
  },
  form: {
    gap: 16,
  },
  inputGroup: {
    gap: 8,
  },
  passwordWrapper: {
    position: 'relative',
    justifyContent: 'center',
  },
  eyeButton: {
    position: 'absolute',
    right: 16,
    zIndex: 2,
    padding: 4,
  },
  forgotButton: {
    alignSelf: 'flex-end',
    marginTop: 2,
  },
  submitButton: {
    marginTop: 8,
  },
  dividerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginVertical: 20,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: colors.line,
  },
  footerRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 28,
  },
});
