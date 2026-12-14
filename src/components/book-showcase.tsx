import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withTiming,
} from 'react-native-reanimated';

import { books } from '@/data/mock';
import { colors, radius } from '@/theme';
import { BookCover } from './book-cover';

/**
 * Editorial 3-book showcase (no tilt, equal symmetrical edges, single load-time entrance).
 */
export function BookShowcase() {
  const reducedMotion = useReducedMotion();

  const leftBook = books.etranger;
  const centerBook = books['pain-nu'];
  const rightBook = books['chanson-douce'];

  const centerProgress = useSharedValue(reducedMotion ? 1 : 0);
  const sideProgress = useSharedValue(reducedMotion ? 1 : 0);

  useEffect(() => {
    if (reducedMotion) return;
    const timing = { duration: 480, easing: Easing.out(Easing.cubic) };
    centerProgress.value = withDelay(80, withTiming(1, timing));
    sideProgress.value = withDelay(180, withTiming(1, timing));
  }, [reducedMotion, centerProgress, sideProgress]);

  const centerStyle = useAnimatedStyle(() => ({
    opacity: centerProgress.value,
    transform: [{ translateY: (1 - centerProgress.value) * 14 }],
  }));

  const leftStyle = useAnimatedStyle(() => ({
    opacity: sideProgress.value * 0.88,
    transform: [
      { translateX: -94 - (1 - sideProgress.value) * 10 },
      { translateY: 14 + (1 - sideProgress.value) * 10 },
    ],
  }));

  const rightStyle = useAnimatedStyle(() => ({
    opacity: sideProgress.value * 0.88,
    transform: [
      { translateX: 94 + (1 - sideProgress.value) * 10 },
      { translateY: 14 + (1 - sideProgress.value) * 10 },
    ],
  }));

  return (
    <View style={styles.container}>
      {/* Left book: L'Étranger (upright, framed cleanly) */}
      <Animated.View style={[styles.bookFrame, styles.sideFrame, leftStyle]}>
        <BookCover book={leftBook} width={124} height={178} />
      </Animated.View>

      {/* Right book: Chanson douce (upright, symmetrical) */}
      <Animated.View style={[styles.bookFrame, styles.sideFrame, rightStyle]}>
        <BookCover book={rightBook} width={124} height={178} />
      </Animated.View>

      {/* Center hero book: Le Pain nu */}
      <Animated.View style={[styles.bookFrame, styles.centerFrame, centerStyle]}>
        <BookCover book={centerBook} width={156} height={224} />
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    height: 248,
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 8,
  },
  bookFrame: {
    position: 'absolute',
    borderRadius: radius.cover,
    borderWidth: 1,
    borderColor: colors.lineStrong,
    overflow: 'hidden',
  },
  sideFrame: {
    zIndex: 1,
  },
  centerFrame: {
    zIndex: 10,
    borderColor: 'rgba(201, 184, 255, 0.35)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 14 },
    shadowOpacity: 0.55,
    shadowRadius: 24,
    elevation: 14,
  },
});
