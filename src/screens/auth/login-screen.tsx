import { useState } from 'react';
import { Modal, Platform, Pressable, StyleSheet, View } from 'react-native';
import { KeyboardAvoidingView, KeyboardAwareScrollView } from 'react-native-keyboard-controller';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { ChevronLeft, Eye, EyeOff, Lock, Mail, X } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Glass, GlassIconButton } from '@/components/glass';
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

export function LoginScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const insets = useSafeAreaInsets();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [forgotOpen, setForgotOpen] = useState(false);
  const [resetEmail, setResetEmail] = useState('');
  const [resetSent, setResetSent] = useState(false);

  const handleLogin = () => {
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      navigation.navigate('Tabs');
    }, 400);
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

          <Button
            variant="ghost"
            size="sm"
            style={styles.forgotButton}
            accessibilityLabel="Mot de passe oublié"
            onPress={() => {
              setResetEmail(email);
              setResetSent(false);
              setForgotOpen(true);
            }}
          >
            <UIText className="text-xs font-medium text-[#B9B5CE]">Mot de passe oublié ?</UIText>
          </Button>

          <Button
            variant="default"
            size="default"
            loading={loading}
            onPress={handleLogin}
            accessibilityLabel="Se connecter"
            style={styles.submitButton}
          >
            <UIText>Se connecter</UIText>
          </Button>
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
          label="Continuer avec Google"
          onPress={() => navigation.navigate('Tabs')}
        />

        {/* Lien bas de page */}
        <View style={styles.footerRow}>
          <Text variant="bodySm" color={colors.ink2}>
            {'Pas encore de compte ? '}
          </Text>
          <Button variant="link" size="sm" className="h-auto px-0" onPress={() => navigation.navigate('Register')}>
            <UIText>Créer un compte</UIText>
          </Button>
        </View>
      </KeyboardAwareScrollView>

      <Modal visible={forgotOpen} transparent animationType="fade" onRequestClose={() => setForgotOpen(false)}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={{ flex: 1, justifyContent: 'center', paddingHorizontal: layout.screenMargin, backgroundColor: 'rgba(8,7,13,0.72)' }}
        >
          <Pressable style={StyleSheet.absoluteFill} onPress={() => setForgotOpen(false)} />
          <Glass radius={26} strong style={{ padding: 20, gap: 14 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
              <Text variant="headlineSm">Mot de passe oublié</Text>
              <GlassIconButton icon={X} size={36} iconSize={18} accessibilityLabel="Fermer" onPress={() => setForgotOpen(false)} />
            </View>
            {resetSent ? (
              <>
                <Text variant="bodySm" color={colors.ink2}>
                  Un lien de réinitialisation a été envoyé à {resetEmail || 'ton adresse e-mail'}.
                </Text>
                <Button variant="default" size="default" onPress={() => setForgotOpen(false)}>
                  <UIText>Retour à la connexion</UIText>
                </Button>
              </>
            ) : (
              <>
                <Text variant="bodySm" color={colors.ink2}>
                  Saisis ton adresse e-mail pour recevoir un lien de réinitialisation.
                </Text>
                <TextField
                  icon={Mail}
                  value={resetEmail}
                  onChangeText={setResetEmail}
                  placeholder="prenom@exemple.com"
                  keyboardType="email-address"
                  autoCapitalize="none"
                />
                <Button
                  variant="default"
                  size="default"
                  disabled={!resetEmail.trim()}
                  onPress={() => setResetSent(true)}
                >
                  <UIText>Envoyer le lien</UIText>
                </Button>
              </>
            )}
          </Glass>
        </KeyboardAvoidingView>
      </Modal>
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
    height: 32,
    paddingHorizontal: 4,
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
  footerRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 28,
  },
});
