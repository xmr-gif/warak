import { View, StyleSheet } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';

import { colors, fonts } from '@/theme';
import { Text } from './text';

export function BrandHeader({ size = 26 }: { size?: number }) {
  return (
    <View style={styles.container}>
      <Svg width={size} height={size} viewBox="0 0 32 32">
        <Circle cx="16" cy="16" r="13" stroke={colors.lavender} strokeWidth="2.5" fill="none" />
        <Path
          d="M 16 8 A 8 8 0 0 1 24 16 A 4.5 4.5 0 0 1 19.5 20.5 A 2.5 2.5 0 0 1 17 18"
          stroke={colors.lavender}
          strokeWidth="2.5"
          strokeLinecap="round"
          fill="none"
        />
      </Svg>
      <View style={styles.textRow}>
        <Text variant="title" weight="medium" style={styles.latinText}>
          warak
        </Text>
        <Text style={styles.arabicText}>ورق</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    justifyContent: 'center',
  },
  textRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 8,
  },
  latinText: {
    fontSize: 22,
    letterSpacing: -0.3,
  },
  arabicText: {
    color: colors.ink,
    fontSize: 20,
    fontFamily: fonts.medium,
  },
});
