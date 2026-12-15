import { useState, type ComponentRef, type Ref } from 'react';
import { TextInput, View, type StyleProp, type TextInputProps, type ViewStyle } from 'react-native';

import { useAppTheme } from '@/data/theme-store';
import { colors, sans, layout, radius, shadows } from '@/theme';
import type { IconComponent } from './button';

type Props = Omit<TextInputProps, 'style'> & {
  icon?: IconComponent;
  /** `rounded` (champs de la planche) ou `pill` (saisie de la discussion). */
  shape?: 'rounded' | 'pill';
  height?: number;
  style?: StyleProp<ViewStyle>;
  ref?: Ref<ComponentRef<typeof TextInput>>;
};

/** Champ de saisie « Champs · 54 à 56 » : repos, puis focus lavande. */
export function TextField({
  icon: Icon,
  shape = 'rounded',
  height = layout.fieldHeight,
  style,
  onFocus,
  onBlur,
  ref,
  ...input
}: Props) {
  const [focused, setFocused] = useState(false);
  const { palette } = useAppTheme();
  return (
    <View
      style={[
        {
          height,
          flexDirection: 'row',
          alignItems: 'center',
          gap: 12,
          paddingHorizontal: shape === 'pill' ? 18 : 16,
          borderRadius: shape === 'pill' ? height / 2 : radius.button,
          borderCurve: shape === 'pill' ? undefined : 'continuous',
          backgroundColor: palette.surface,
          borderWidth: 1,
          borderColor: focused ? palette.lavender : palette.line,
          boxShadow: focused ? shadows.focusRing : undefined,
        },
        style,
      ]}
    >
      {Icon ? <Icon size={18} color={focused ? palette.lavender : palette.ink3} strokeWidth={2} /> : null}
      <TextInput
        ref={ref}
        placeholderTextColor={palette.ink3}
        selectionColor={palette.lavender}
        cursorColor={palette.lavender}
        keyboardAppearance={palette.isDark ? 'dark' : 'light'}
        maxFontSizeMultiplier={1.4}
        {...input}
        onFocus={(e) => {
          setFocused(true);
          onFocus?.(e);
        }}
        onBlur={(e) => {
          setFocused(false);
          onBlur?.(e);
        }}
        style={{ flex: 1, height: '100%', ...sans.regular, fontSize: 15, color: palette.ink, padding: 0 }}
      />
    </View>
  );
}
