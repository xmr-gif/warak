import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { KeyboardAwareScrollView } from 'react-native-keyboard-controller';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { ChevronLeft, Eye, EyeOff, Lock, Mail, User } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { GoogleButton } from '@/components/google-button';
import { Screen } from '@/components/halo';
import { IconButton } from '@/components/icon-button';
import { Text } from '@/components/text';
import { TextField } from '@/components/text-field';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { Text as UIText } from '@/components/ui/text';
import type { RootStackParamList } from '@/navigation/types';
import { colors, layout } from '@/theme';

export function RegisterScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const insets = useSafeAreaInsets();

  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const handleContinue = () => {
    navigation.navigate('Interests');
  };

  return (
    <Screen halo="top">
      <KeyboardAwareScrollView
        bottomOffset={24}
        contentContainerStyle={[
          styles.container,
          { paddingTop: Math.max(insets.top, 16), paddingBottom: Math.max(insets.bottom, 24) },
        ]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* En-tête avec indicateur d'étape */}
        <View style={styles.headerRow}>
          <IconButton
            icon={ChevronLeft}
            variant="surface"
            iconSize={22}
            accessibilityLabel="Retour"
            onPress={() => (navigation.canGoBack() ? navigation.goBack() : navigation.navigate('Welcome'))}
          />
          <View style={styles.stepIndicator}>
            <Text variant="caption" weight="medium" color={colors.ink2}>
              Étape 1 sur 2
            </Text>
            <View style={styles.stepPills}>
              <View style={[styles.pill, styles.pillActive]} />
              <View style={[styles.pill, styles.pillInactive]} />
            </View>
          </View>
        </View>

        {/* Titre & sous-titre */}
        <View style={styles.titleSection}>
          <Text variant="title" style={styles.title}>
            Crée ton compte
          </Text>
          <Text variant="body" color={colors.ink2} style={styles.subtitle}>
            Rejoins Warak et commence à découvrir tes prochains livres.
          </Text>
        </View>

        {/* Formulaire */}
        <View style={styles.form}>
          <View style={styles.inputGroup}>
            <Label>{"Nom d'utilisateur"}</Label>
            <TextField
              icon={User}
              value={username}
              onChangeText={setUsername}
              placeholder="@ton.pseudo"
              autoCapitalize="none"
            />
          </View>

          <View style={styles.inputGroup}>
            <Label>Adresse e-mail</Label>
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
            <Label>Mot de passe</Label>
            <View style={styles.passwordWrapper}>
              <TextField
                icon={Lock}
                value={password}
                onChangeText={setPassword}
                placeholder="8 caractères minimum"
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

          <Button
            variant="default"
            size="default"
            onPress={handleContinue}
            accessibilityLabel="Continuer vers le choix des intérêts"
            style={styles.submitButton}
          >
            <UIText>Continuer</UIText>
          </Button>

          <Text variant="caption" color={colors.ink3} style={styles.termsText}>
            {"En continuant, tu acceptes nos conditions d'utilisation et notre politique de confidentialité."}
          </Text>
        </View>

        {/* Séparateur « ou » */}
        <View style={styles.dividerRow}>
          <Separator className="flex-1" />
          <Text variant="caption" color={colors.ink3}>
            ou
          </Text>
          <Separator className="flex-1" />
        </View>

        {/* Bouton Google */}
        <GoogleButton
          label="S'inscrire avec Google"
          onPress={() => navigation.navigate('Interests')}
        />

        {/* Lien bas de page */}
        <View style={styles.footerRow}>
          <Text variant="bodySm" color={colors.ink2}>
            {'Déjà inscrit ? '}
          </Text>
          <Button variant="link" size="sm" className="h-auto px-0" onPress={() => navigation.navigate('Login')}>
            <UIText>Se connecter</UIText>
          </Button>
        </View>
      </KeyboardAwareScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: layout.screenMargin,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  stepIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  stepPills: {
    flexDirection: 'row',
    gap: 4,
  },
  pill: {
    width: 24,
    height: 4,
    borderRadius: 2,
  },
  pillActive: {
    backgroundColor: colors.lavender,
  },
  pillInactive: {
    backgroundColor: colors.surfaceRaised,
  },
  titleSection: {
    marginBottom: 24,
  },
  title: {
    lineHeight: 36,
  },
  subtitle: {
    marginTop: 8,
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
  submitButton: {
    marginTop: 8,
  },
  termsText: {
    textAlign: 'center',
    lineHeight: 18,
    paddingHorizontal: 8,
    marginTop: 4,
  },
  dividerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginVertical: 20,
  },
  footerRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 24,
  },
});
