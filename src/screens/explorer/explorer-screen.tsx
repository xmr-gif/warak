import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { ChevronRight, Search, SlidersHorizontal, Star } from 'lucide-react-native';

import { BookCover } from '@/components/book-cover';
import { Card } from '@/components/card';
import { FilterChip } from '@/components/chip';
import { Gradient } from '@/components/gradient';
import { Screen } from '@/components/halo';
import { IconButton } from '@/components/icon-button';
import { SectionHeader } from '@/components/section-header';
import { Text } from '@/components/text';
import { TextField } from '@/components/text-field';
import { books } from '@/data/mock';
import { useTabBarSpace } from '@/navigation/tab-bar';
import type { RootStackParamList } from '@/navigation/types';
import { categoryGradients, colors, layout, radius, type Category } from '@/theme';

const filterCategories = [
  { id: 'pour-moi', label: 'Pour moi' },
  { id: 'sf', label: 'Science-fiction' },
  { id: 'philo', label: 'Philosophie' },
  { id: 'classiques', label: 'Classiques' },
  { id: 'psycho', label: 'Psychologie' },
];

const sfBooks = [books.dune, books.neuromancien, books.solaris];

const themes: { id: string; label: string; count: string; category: Category }[] = [
  { id: 'classiques', label: 'Classiques', count: '1 240 livres', category: 'classiques' },
  { id: 'philo', label: 'Philosophie', count: '680 livres', category: 'philo' },
  { id: 'sf', label: 'Science-fiction', count: '1 050 livres', category: 'sf' },
  { id: 'psycho', label: 'Psychologie', count: '890 livres', category: 'psycho' },
];

export function ExplorerScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const tabBarSpace = useTabBarSpace();

  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('pour-moi');

  const trendingBook = books['nuit-sacree'];

  return (
    <Screen halo="top">
      <ScrollView
        contentContainerStyle={[styles.container, { paddingBottom: tabBarSpace + 24 }]}
        showsVerticalScrollIndicator={false}
      >
        {/* Titre */}
        <View style={styles.titleRow}>
          <Text variant="title">Explorer</Text>
        </View>

        {/* Barre de recherche avec bouton filtre */}
        <View style={styles.searchRow}>
          <View style={styles.searchInputWrap}>
            <TextField
              icon={Search}
              value={search}
              onChangeText={setSearch}
              placeholder="Titre, auteur, thème..."
              height={48}
            />
          </View>
          <IconButton
            icon={SlidersHorizontal}
            variant="surface"
            iconSize={20}
            accessibilityLabel="Filtres"
            style={styles.filterBtn}
          />
        </View>

        {/* Chips de filtres */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipsRow}
        >
          {filterCategories.map((c) => (
            <FilterChip
              key={c.id}
              label={c.label}
              active={selectedCategory === c.id}
              onPress={() => setSelectedCategory(c.id)}
            />
          ))}
        </ScrollView>

        {/* Tendance cette semaine */}
        <View style={styles.section}>
          <Card
            onPress={() => navigation.navigate('Livre', { bookId: trendingBook.id })}
            accessibilityLabel={`Tendance cette semaine : ${trendingBook.title}`}
            style={styles.trendingCard}
          >
            <BookCover book={trendingBook} width={88} height={126} />
            <View style={styles.trendingMeta}>
              <Text variant="overline" color={colors.ink3}>
                TENDANCE CETTE SEMAINE
              </Text>
              <Text variant="headline" style={styles.trendingTitle}>
                {trendingBook.title}
              </Text>
              <Text variant="caption" color={colors.ink2}>
                Tahar Ben Jelloun · Roman
              </Text>
              <View style={styles.trendingRating}>
                <Star size={13} color={colors.note} fill={colors.note} />
                <Text variant="caption" weight="medium" color={colors.ink2}>
                  4,3 · 1 248 lecteurs
                </Text>
              </View>
              <View style={styles.seeSheetRow}>
                <Text variant="label" weight="semibold" color={colors.lavender}>
                  Voir la fiche
                </Text>
                <ChevronRight size={14} color={colors.lavender} />
              </View>
            </View>
          </Card>
        </View>

        {/* Section Science-fiction */}
        <View style={styles.section}>
          <SectionHeader
            title="Science-fiction"
            actionLabel="Voir tout"
            onAction={() => {}}
          />
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.booksScroll}
          >
            {sfBooks.map((book) => (
              <Pressable
                key={book.id}
                style={styles.bookCard}
                onPress={() => navigation.navigate('Livre', { bookId: book.id })}
                accessibilityRole="button"
                accessibilityLabel={`${book.title} par ${book.author}`}
              >
                <BookCover book={book} width={100} height={145} />
                <Text variant="bodySm" weight="semibold" numberOfLines={1} style={styles.bookTitle}>
                  {book.title}
                </Text>
                <Text variant="caption" color={colors.ink3} numberOfLines={1}>
                  {book.author}
                </Text>
              </Pressable>
            ))}
          </ScrollView>
        </View>

        {/* Section « Parcourir par thème » */}
        <View style={styles.section}>
          <View style={styles.themeSectionHeader}>
            <Text variant="headline">Parcourir par thème</Text>
          </View>
          <View style={styles.themesGrid}>
            {themes.map((t) => (
              <Pressable
                key={t.id}
                style={styles.themeCardWrap}
                onPress={() => setSelectedCategory(t.id)}
                accessibilityRole="button"
                accessibilityLabel={`${t.label}, ${t.count}`}
              >
                <Gradient
                  {...categoryGradients[t.category]}
                  style={styles.themeCard}
                >
                  <Text variant="headline" style={styles.themeLabel}>
                    {t.label}
                  </Text>
                  <Text variant="caption" weight="medium" style={styles.themeCount}>
                    {t.count}
                  </Text>
                </Gradient>
              </Pressable>
            ))}
          </View>
        </View>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingTop: 16,
  },
  titleRow: {
    paddingHorizontal: layout.screenMargin,
    marginBottom: 16,
  },
  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: layout.screenMargin,
    marginBottom: 16,
  },
  searchInputWrap: {
    flex: 1,
  },
  filterBtn: {
    width: 48,
    height: 48,
    borderRadius: radius.button,
  },
  chipsRow: {
    paddingHorizontal: layout.screenMargin,
    gap: 8,
    marginBottom: 20,
  },
  section: {
    marginBottom: 24,
  },
  trendingCard: {
    marginHorizontal: layout.screenMargin,
    flexDirection: 'row',
    gap: 16,
    alignItems: 'center',
  },
  trendingMeta: {
    flex: 1,
    gap: 4,
  },
  trendingTitle: {
    fontSize: 20,
    lineHeight: 24,
  },
  trendingRating: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 2,
  },
  seeSheetRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 6,
  },
  booksScroll: {
    paddingHorizontal: layout.screenMargin,
    gap: 14,
    marginTop: 10,
  },
  bookCard: {
    width: 100,
  },
  bookTitle: {
    marginTop: 8,
  },
  themeSectionHeader: {
    paddingHorizontal: layout.screenMargin,
    marginBottom: 12,
  },
  themesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    paddingHorizontal: layout.screenMargin,
  },
  themeCardWrap: {
    width: '48%',
    borderRadius: radius.card,
    overflow: 'hidden',
  },
  themeCard: {
    height: 96,
    padding: 14,
    justifyContent: 'flex-end',
  },
  themeLabel: {
    color: colors.onGradient,
    fontSize: 17,
    lineHeight: 20,
  },
  themeCount: {
    color: colors.onGradient,
    opacity: 0.75,
    marginTop: 2,
  },
});
