import { Text as RNText, type TextProps as RNTextProps } from 'react-native';

import { useAppTheme } from '@/data/theme-store';
import { colors, fonts, type, weights, type TextVariant, type Weight } from '@/theme';

export type TextProps = RNTextProps & {
  /** Style de la planche : `title`, `section`, `body`, `caption`… */
  variant?: TextVariant;
  /** Change la graisse sans changer la taille. */
  weight?: Weight;
  color?: string;
  align?: 'left' | 'center' | 'right';
};

const serifFamilies: string[] = [fonts.serif, fonts.serifSemiBold];

/** Texte de l'app. Les écrans ne fixent jamais `fontSize` eux-mêmes. */
export function Text({
  variant = 'body',
  weight,
  color,
  align,
  style,
  maxFontSizeMultiplier = 1.4,
  ...props
}: TextProps) {
  const { palette } = useAppTheme();
  const base = type[variant];
  const resolvedColor =
    color === undefined || color === colors.ink
      ? palette.ink
      : color === colors.ink2
        ? palette.ink2
        : color === colors.ink3
          ? palette.ink3
          : color === colors.lavender
            ? palette.lavender
            : color;
  const family = weight
    ? 'fontFamily' in base && serifFamilies.includes(base.fontFamily as string)
      ? weights[weight].serif
      : weights[weight].sans
    : undefined;

  return (
    <RNText
      maxFontSizeMultiplier={maxFontSizeMultiplier}
      {...props}
      style={[
        base,
        { color: resolvedColor },
        family,
        align ? { textAlign: align } : null,
        style,
      ]}
    />
  );
}
