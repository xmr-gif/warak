import type { ComponentType } from 'react';
import type { StyleProp, ViewStyle } from 'react-native';

import {
  Button as UIButton,
  type ButtonProps as UIButtonProps,
} from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import type { LucideIcon } from 'lucide-react-native';

/** Signature commune des icônes lucide-react-native et de nos icônes SVG. */
export type IconComponent = ComponentType<{
  size?: number;
  color?: string;
  strokeWidth?: number;
  fill?: string;
}>;

const variantMap: Record<
  'primary' | 'secondary' | 'outline' | 'surface' | 'ghost' | 'destructive' | 'link',
  NonNullable<UIButtonProps['variant']>
> = {
  primary: 'default',
  secondary: 'secondary',
  outline: 'outline',
  surface: 'surface',
  ghost: 'ghost',
  destructive: 'destructive',
  link: 'link',
};

const sizeMap: Record<'lg' | 'md' | 'sm', NonNullable<UIButtonProps['size']>> = {
  lg: 'default',
  md: 'md',
  sm: 'sm',
};

export type ButtonProps = {
  title: string;
  onPress?: () => void;
  variant?: keyof typeof variantMap;
  size?: keyof typeof sizeMap;
  icon?: IconComponent;
  disabled?: boolean;
  loading?: boolean;
  accessibilityLabel?: string;
  className?: string;
  /** Mise en page seulement (marges, flex, largeur). */
  style?: StyleProp<ViewStyle>;
};

/**
 * Bouton unifié Warak — délègue à `@/components/ui/button` (reactnativereusables + cva).
 * Préférer l'import direct `@/components/ui/button` pour les nouveaux écrans.
 */
export function Button({
  title,
  onPress,
  variant = 'primary',
  size = 'lg',
  icon: IconComp,
  disabled,
  loading,
  accessibilityLabel,
  className,
  style,
}: ButtonProps) {
  return (
    <UIButton
      variant={variantMap[variant]}
      size={sizeMap[size]}
      disabled={disabled}
      loading={loading}
      onPress={onPress}
      accessibilityLabel={accessibilityLabel}
      className={className}
      style={style}
    >
      {IconComp ? <Icon as={IconComp as LucideIcon} className="size-5" /> : null}
      <Text numberOfLines={1}>{title}</Text>
    </UIButton>
  );
}
