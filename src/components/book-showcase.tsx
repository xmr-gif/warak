import { View, StyleSheet } from 'react-native';

import { books } from '@/data/mock';
import { BookCover } from './book-cover';
import { shadows } from '@/theme';

export function BookShowcase() {
  const leftBook = books.etranger;
  const centerBook = books['pain-nu'];
  const rightBook = books['chanson-douce'];

  const width = 148;
  const height = 212;

  return (
    <View style={styles.container}>
      {/* Left book: L'Étranger */}
      <View style={[styles.bookWrapper, styles.leftBook]}>
        <BookCover book={leftBook} width={width} height={height} />
      </View>

      {/* Right book: Chanson douce */}
      <View style={[styles.bookWrapper, styles.rightBook]}>
        <BookCover book={rightBook} width={width} height={height} />
      </View>

      {/* Center book: Le Pain nu (on top) */}
      <View style={[styles.bookWrapper, styles.centerBook]}>
        <BookCover book={centerBook} width={width + 12} height={height + 18} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    height: 250,
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 14,
  },
  bookWrapper: {
    position: 'absolute',
  },
  leftBook: {
    transform: [{ translateX: -68 }, { translateY: 10 }, { rotate: '-10deg' }],
    zIndex: 1,
    opacity: 0.9,
  },
  rightBook: {
    transform: [{ translateX: 68 }, { translateY: 10 }, { rotate: '10deg' }],
    zIndex: 2,
    opacity: 0.9,
  },
  centerBook: {
    transform: [{ translateX: 0 }, { translateY: -6 }],
    zIndex: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.5,
    shadowRadius: 20,
    elevation: 12,
  },
});
