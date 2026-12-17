import { useMemo, useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import Animated from 'react-native-reanimated';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Check, ChevronLeft, ChevronRight, Search, SlidersHorizontal, Star, X } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BookCover } from '@/components/book-cover';
import { Button } from '@/components/button';
import { Card } from '@/components/card';
import { Glass, GlassIconButton, GlassTabs, HeaderProfileButton } from '@/components/glass';
import { Gradient } from '@/components/gradient';
import { Screen } from '@/components/halo';
import { ScreenHeader, useHeaderScroll } from '@/components/screen-header';
import { SectionHeader } from '@/components/section-header';
import { Text } from '@/components/text';
import { TextField } from '@/components/text-field';
import { books } from '@/data/mock';
import { useProfile } from '@/data/profile-store';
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
  const insets = useSafeAreaInsets();
  const tabBarSpace = useTabBarSpace();
  const { interests } = useProfile();
  const { scrollY, scrollHandler, headerSpace } = useHeaderScroll(true);

  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('pour-moi');
  const [sortBy, setSortBy] = useState<'popular' | 'alpha'>('popular');
  const [filterOpen, setFilterOpen] = useState(false);

  const trendingBook = books['nuit-sacree'];

  const filteredBooks = useMemo(() => {
    const q = search.trim().toLowerCase();
    const interestCats = interests.map((i) => i.category);
    let list = Object.values(books);
    if (selectedCategory !== 'pour-moi') {
      list = list.filter((b) => b.category === selectedCategory);
    } else if (interestCats.length > 0) {
      list = [...list].sort(
        (a, b) => Number(interestCats.includes(b.category)) - Number(interestCats.includes(a.category)),
      );
    }
    if (q) {
      list = list.filter(
        (b) => b.title.toLowerCase().includes(q) || b.author.toLowerCase().includes(q),
      );
    }
    if (sortBy === 'alpha') {
      list = [...list].sort((a, b) => a.title.localeCompare(b.title));
    }
    return list;
  }, [search, selectedCategory, sortBy, interests]);

  const activeCategoryLabel =
    filterCategories.find((c) => c.id === selectedCategory)?.label ?? 'Science-fiction';
  const showFilteredGrid = search.trim().length > 0 || selectedCategory !== 'pour-moi' || sortBy !== 'popular';

  return (
    <Screen halo="top">
      {/* Titre fixe + sections vitrées intégrées dans l'en-tête. */}
      <ScreenHeader
        scrollY={scrollY}
        style={{ justifyContent: 'space-between' }}
        bottom={
          <GlassTabs
            tabs={filterCategories.map((c) => ({ value: c.id, label: c.label }))}
            value={selectedCategory}
            onChange={setSelectedCategory}
          />
        }
      >
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
          <GlassIconButton
            icon={ChevronLeft}
            iconSize={22}
            accessibilityLabel="Retour"
            onPress={() => (navigation.canGoBack() ? navigation.goBack() : navigation.navigate('Tabs'))}
          />
          <Text variant="title" accessibilityRole="header">
            Explorer
          </Text>
        </View>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <GlassIconButton
            icon={SlidersHorizontal}
            color={sortBy !== 'popular' || selectedCategory !== 'pour-moi' ? colors.lavender : colors.ink}
            accessibilityLabel="Filtres"
            onPress={() => setFilterOpen(true)}
          />
          <HeaderProfileButton />
        </View>
      </ScreenHeader>

      <Animated.ScrollView
        onScroll={scrollHandler}
        scrollEventThrottle={16}
        scrollIndicatorInsets={{ top: headerSpace }}
        contentContainerStyle={[
          styles.container,
          {
            paddingTop: headerSpace + 12,
            paddingBottom: tabBarSpace + 24,
            paddingLeft: insets.left,
            paddingRight: insets.right,
          },
        ]}
        showsVerticalScrollIndicator={false}>
        {/* Barre de recherche */}
        <View style={styles.searchRow}>
          <View style={styles.searchInputWrap}>
            <TextField
              icon={Search}
              value={search}
              onChangeText={setSearch}
              placeholder="Titre, auteur, thème..."
              clearButtonMode="while-editing"
              height={48}
            />
          </View>
        </View>

        {showFilteredGrid ? (
          <View style={styles.section}>
            <SectionHeader
              title={search.trim() ? `Résultats (${filteredBooks.length})` : activeCategoryLabel}
              actionLabel="Réinitialiser"
              onAction={() => {
                setSearch('');
                setSelectedCategory('pour-moi');
                setSortBy('popular');
              }}
            />
            {filteredBooks.length > 0 ? (
              <View style={styles.resultsGrid}>
                {filteredBooks.map((book) => (
                  <Pressable
                    key={book.id}
                    style={styles.resultItem}
                    onPress={() => navigation.navigate('Livre', { bookId: book.id })}
                    accessibilityRole="button"
                    accessibilityLabel={`${book.title} par ${book.author}`}
                  >
                    <BookCover book={book} width={104} height={150} />
                    <Text variant="bodySm" weight="semibold" numberOfLines={1} style={styles.bookTitle}>
                      {book.title}
                    </Text>
                    <Text variant="caption" color={colors.ink3} numberOfLines={1}>
                      {book.author}
                    </Text>
                  </Pressable>
                ))}
              </View>
            ) : (
              <Text variant="bodySm" color={colors.ink3} align="center" style={{ paddingVertical: 28 }}>
                Aucun livre trouvé pour cette recherche.
              </Text>
            )}
          </View>
        ) : null}

        {/* Tendance cette semaine */}
        <View style={styles.section}>
          <Card
            onPress={() => navigation.navigate('Livre', { bookId: trendingBook.id })}
            accessibilityLabel={`Tendance cette semaine : ${trendingBook.title}`}
            style={styles.trendingCard}>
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
          <SectionHeader title="Science-fiction" actionLabel="Voir tout" onAction={() => setSelectedCategory('sf')} />
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.booksScroll}>
            {sfBooks.map((book) => (
              <Pressable
                key={book.id}
                style={styles.bookCard}
                onPress={() => navigation.navigate('Livre', { bookId: book.id })}
                accessibilityRole="button"
                accessibilityLabel={`${book.title} par ${book.author}`}>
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
                accessibilityLabel={`${t.label}, ${t.count}`}>
                <Gradient {...categoryGradients[t.category]} style={styles.themeCard}>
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
      </Animated.ScrollView>

      <Modal visible={filterOpen} transparent animationType="fade" onRequestClose={() => setFilterOpen(false)}>
        <Pressable
          style={{ flex: 1, justifyContent: 'center', paddingHorizontal: layout.screenMargin, backgroundColor: 'rgba(8,7,13,0.72)' }}
          onPress={() => setFilterOpen(false)}
        >
          <Pressable onPress={() => {}}>
            <Glass radius={26} strong style={{ padding: 20, gap: 16 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                <Text variant="headlineSm">Filtres et tri</Text>
                <GlassIconButton icon={X} size={36} iconSize={18} accessibilityLabel="Fermer" onPress={() => setFilterOpen(false)} />
              </View>

              <View style={{ gap: 8 }}>
                <Text variant="overline" color={colors.ink3}>
                  Trier par
                </Text>
                {(
                  [
                    { value: 'popular', label: 'Tendances' },
                    { value: 'alpha', label: 'Ordre alphabétique (A–Z)' },
                  ] as const
                ).map((opt) => {
                  const selected = sortBy === opt.value;
                  return (
                    <Pressable
                      key={opt.value}
                      onPress={() => setSortBy(opt.value)}
                      style={{
                        flexDirection: 'row',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        paddingVertical: 10,
                        paddingHorizontal: 14,
                        borderRadius: 14,
                        backgroundColor: selected ? 'rgba(201,184,255,0.14)' : colors.surface,
                      }}
                    >
                      <Text variant="bodyStrong" color={selected ? colors.lavender : colors.ink}>
                        {opt.label}
                      </Text>
                      {selected ? <Check size={17} color={colors.lavender} /> : null}
                    </Pressable>
                  );
                })}
              </View>

              <View style={{ flexDirection: 'row', gap: 10 }}>
                <Button
                  title="Réinitialiser"
                  variant="secondary"
                  style={{ flex: 1 }}
                  onPress={() => {
                    setSelectedCategory('pour-moi');
                    setSortBy('popular');
                    setSearch('');
                    setFilterOpen(false);
                  }}
                />
                <Button title="Appliquer" style={{ flex: 1 }} onPress={() => setFilterOpen(false)} />
              </View>
            </Glass>
          </Pressable>
        </Pressable>
      </Modal>
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingTop: 16,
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
  resultsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: layout.screenMargin,
    gap: 14,
    marginTop: 12,
  },
  resultItem: {
    width: 104,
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
