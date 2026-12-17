import type { ReactNode } from 'react';
import { Platform, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, {
  Extrapolation,
  interpolate,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useSharedValue,
  type SharedValue,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useAppTheme } from '@/data/theme-store';
import { layout } from '@/theme';

const HEADER_BOTTOM_PADDING = 8;
const SCROLL_FADE_DISTANCE = 28;
/** Hauteur de la rangée d'onglets vitrés (`bottom`) intégrée à l'en-tête. */
const HEADER_TABS_HEIGHT = 46;

/** Hauteur totale réservée en haut d'un ScrollView passant sous un ScreenHeader flottant. */
export function useHeaderSpace(withTabs = false) {
  const insets = useSafeAreaInsets();
  const topInset = Math.max(insets.top, 12);
  return (
    topInset + layout.headerTop + layout.headerHeight + HEADER_BOTTOM_PADDING + (withTabs ? HEADER_TABS_HEIGHT : 0)
  );
}

/**
 * État et gestionnaire de défilement pour un ScreenHeader vitré (style WhatsApp).
 * À associer à `<Animated.ScrollView onScroll={scrollHandler} scrollEventThrottle={16}>`.
 */
export function useHeaderScroll(withTabs = false) {
  const scrollY = useSharedValue(0);
  const headerSpace = useHeaderSpace(withTabs);
  const scrollHandler = useAnimatedScrollHandler({
    onScroll: (event) => {
      scrollY.value = event.contentOffset.y;
    },
  });

  return { scrollY, scrollHandler, headerSpace };
}

/**
 * Rangée d'en-tête de 44 pt posée sous la zone sûre du haut.
 * Le contenu (titre, retour, actions) est libre : chaque écran compose le sien.
 *
 * Quand `scrollY` est fourni, l'en-tête flotte au-dessus du contenu :
 * normal et transparent au repos (`scrollY <= 0`), il devient vitré,
 * translucide et légèrement fondu dès que l'utilisateur défile.
 */
export function ScreenHeader({
  children,
  paddingHorizontal = layout.screenMargin,
  scrollY,
  bottom,
  style,
}: {
  children: ReactNode;
  /** Rangée d'onglets vitrés (`GlassTabs`) rattachée à l'en-tête ; utiliser `useHeaderScroll(true)`. */
  bottom?: ReactNode;
  paddingHorizontal?: number;
  scrollY?: SharedValue<number>;
  style?: StyleProp<ViewStyle>;
}) {
  const insets = useSafeAreaInsets();
  const { palette } = useAppTheme();
  const headerSpace = useHeaderSpace(!!bottom);

  const tintStyle = useAnimatedStyle(() => {
    const y = scrollY ? scrollY.value : 0;
    return {
      opacity: interpolate(y, [0, SCROLL_FADE_DISTANCE], [0.1, 1], Extrapolation.CLAMP),
    };
  });

  const contentFadeStyle = useAnimatedStyle(() => {
    const y = scrollY ? scrollY.value : 0;
    return {
      opacity: interpolate(y, [0, SCROLL_FADE_DISTANCE], [1, 1], Extrapolation.CLAMP),
    };
  });

  if (!scrollY) {
    return (
      <View
        style={[
          {
            marginTop: Math.max(insets.top, 12) + layout.headerTop,
            minHeight: layout.headerHeight,
            paddingLeft: paddingHorizontal + insets.left,
            paddingRight: paddingHorizontal + insets.right,
            flexDirection: 'row',
            alignItems: 'center',
          },
          style,
        ]}
      >
        {children}
      </View>
    );
  }

  return (
    <View
      style={{
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        zIndex: 20,
        minHeight: headerSpace,
        paddingTop: Math.max(insets.top, 12) + layout.headerTop,
        paddingBottom: HEADER_BOTTOM_PADDING,
      }}
    >
      {/* Flou progressif continu du haut vers le bas (aucune ligne horizontale) */}
      <View
        pointerEvents="none"
        style={[
          styles.progressiveBackdrop,
          Platform.OS === 'web'
            ? ({
                backdropFilter: 'blur(16px)',
                WebkitBackdropFilter: 'blur(16px)',
                maskImage:
                  'linear-gradient(to bottom, rgba(0,0,0,1) 0%, rgba(0,0,0,0.78) 28%, rgba(0,0,0,0.32) 60%, rgba(0,0,0,0.06) 84%, rgba(0,0,0,0) 100%)',
                WebkitMaskImage:
                  'linear-gradient(to bottom, rgba(0,0,0,1) 0%, rgba(0,0,0,0.78) 28%, rgba(0,0,0,0.32) 60%, rgba(0,0,0,0.06) 84%, rgba(0,0,0,0) 100%)',
              } as ViewStyle)
            : null,
        ]}
      >
        {Platform.OS !== 'web' ? (
          <>
            <BlurView
              intensity={14}
              tint={palette.blurTint}
              style={[styles.blurSlice, { top: 0, height: '40%' }]}
            />
            <BlurView
              intensity={9}
              tint={palette.blurTint}
              style={[styles.blurSlice, { top: 0, height: '60%' }]}
            />
            <BlurView
              intensity={5}
              tint={palette.blurTint}
              style={[styles.blurSlice, { top: 0, height: '78%' }]}
            />
            <BlurView
              intensity={2}
              tint={palette.blurTint}
              style={[styles.blurSlice, { top: 0, height: '94%' }]}
            />
          </>
        ) : null}
        <Animated.View style={[StyleSheet.absoluteFill, tintStyle]}>
          <LinearGradient
            colors={palette.headerFade}
            locations={[0, 0.48, 1]}
            style={StyleSheet.absoluteFill}
          />
        </Animated.View>
      </View>

      <Animated.View
        style={[
          {
            minHeight: layout.headerHeight,
            paddingLeft: paddingHorizontal + insets.left,
            paddingRight: paddingHorizontal + insets.right,
            flexDirection: 'row',
            alignItems: 'center',
          },
          contentFadeStyle,
          style,
        ]}
      >
        {children}
      </Animated.View>
      {bottom ? <View style={{ height: HEADER_TABS_HEIGHT, justifyContent: 'flex-end' }}>{bottom}</View> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  progressiveBackdrop: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: -36,
  },
  blurSlice: {
    position: 'absolute',
    left: 0,
    right: 0,
  },
});
