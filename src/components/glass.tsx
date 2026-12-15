import type { ReactNode } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { BlurView } from 'expo-blur';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { people, profile } from '@/data/mock';
import { useProfile } from '@/data/profile-store';
import { useAppTheme } from '@/data/theme-store';
import { colors, layout } from '@/theme';
import { Avatar } from './avatar';
import type { IconComponent } from './button';
import { Text } from './text';

/** Fond vitré commun (flou + voile blanc très léger + contour fin), style Substack. */
export function Glass({
  children,
  radius = 999,
  style,
  strong,
}: {
  children?: ReactNode;
  radius?: number;
  style?: StyleProp<ViewStyle>;
  /** Voile un peu plus marqué (barre d'onglets flottante). */
  strong?: boolean;
}) {
  const { palette } = useAppTheme();
  return (
    <View
      style={[
        {
          borderRadius: radius,
          overflow: 'hidden',
          borderWidth: StyleSheet.hairlineWidth,
          borderColor: palette.glassBorder,
        },
        Platform.OS === 'web'
          ? ({ backdropFilter: 'blur(18px)', WebkitBackdropFilter: 'blur(18px)' } as ViewStyle)
          : null,
        style,
      ]}
    >
      <BlurView intensity={strong ? 45 : 30} tint={palette.blurTint} style={StyleSheet.absoluteFill} />
      <View
        pointerEvents="none"
        style={[StyleSheet.absoluteFill, { backgroundColor: strong ? palette.glassStrongTint : palette.glassTint }]}
      />
      {children}
    </View>
  );
}

/** Bouton rond vitré (retour, plus, avatar…). Boutons séparés dans l'en-tête. */
export function GlassIconButton({
  icon: Icon,
  accessibilityLabel,
  onPress,
  size = 44,
  iconSize = 20,
  color,
  style,
}: {
  icon: IconComponent;
  accessibilityLabel: string;
  onPress?: () => void;
  size?: number;
  iconSize?: number;
  color?: string;
  style?: StyleProp<ViewStyle>;
}) {
  const { palette } = useAppTheme();
  const iconColor =
    color === undefined || color === colors.ink
      ? palette.ink
      : color === colors.lavender
        ? palette.lavender
        : color;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      onPress={onPress}
      style={({ pressed }) => [{ opacity: pressed ? 0.65 : 1 }, style]}
    >
      <Glass radius={size / 2} style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
        <Icon size={iconSize} color={iconColor} strokeWidth={2} />
      </Glass>
    </Pressable>
  );
}

/** Pilule vitrée regroupant plusieurs actions à droite de l'en-tête (recherche + avatar). */
export function GlassPill({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  return (
    <Glass style={[{ height: 44, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 6, gap: 2 }, style]}>
      {children}
    </Glass>
  );
}

/** Bouton avatar de profil dans l'en-tête de chaque onglet (style Substack). */
export function HeaderProfileButton({ size = 44 }: { size?: number }) {
  const navigation = useNavigation();
  const me = people[profile.personId];
  const { initials, avatarUri } = useProfile();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Ouvrir mon profil"
      onPress={() => navigation.navigate('Profil')}
      style={({ pressed }) => ({ opacity: pressed ? 0.7 : 1 })}
    >
      <Glass radius={size / 2} style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
        <Avatar initials={initials} imageUri={avatarUri} tone={me.tone} variant="ring" size={size - 8} />
      </Glass>
    </Pressable>
  );
}

type Tab<T extends string> = { value: T; label: string };

/**
 * Onglets défilants faisant partie de l'en-tête : l'onglet actif est une pilule vitrée,
 * les autres sont du texte gris simple (style Substack).
 */
export function GlassTabs<T extends string>({
  tabs,
  value,
  onChange,
}: {
  tabs: Tab<T>[];
  value: T;
  onChange: (value: T) => void;
}) {
  const insets = useSafeAreaInsets();
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      accessibilityRole="tablist"
      style={{ flexGrow: 0 }}
      contentContainerStyle={{
        paddingLeft: layout.screenMargin + insets.left,
        paddingRight: layout.screenMargin + insets.right,
        gap: 6,
        alignItems: 'center',
      }}
    >
      {tabs.map((t) => {
        const active = t.value === value;
        const label = (
          <Text variant="bodySm" weight="semibold" color={active ? colors.ink : colors.ink3}>
            {t.label}
          </Text>
        );
        return (
          <Pressable
            key={t.value}
            accessibilityRole="tab"
            accessibilityState={{ selected: active }}
            onPress={() => onChange(t.value)}
            style={({ pressed }) => ({ opacity: pressed ? 0.7 : 1 })}
          >
            {active ? (
              <Glass style={{ height: 38, paddingHorizontal: 16, justifyContent: 'center' }}>{label}</Glass>
            ) : (
              <View style={{ height: 38, paddingHorizontal: 12, justifyContent: 'center' }}>{label}</View>
            )}
          </Pressable>
        );
      })}
    </ScrollView>
  );
}
