import { useState } from 'react';
import { Modal, Pressable, ScrollView, Share, StyleSheet, View } from 'react-native';
import Animated from 'react-native-reanimated';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  Bookmark,
  Check,
  FileText,
  Heart,
  MessageCircle,
  MoreHorizontal,
  Search,
  Star,
} from 'lucide-react-native';

import { Avatar } from '@/components/avatar';
import { BookCover } from '@/components/book-cover';
import { WarakLogo } from '@/components/brand-header';
import { Card } from '@/components/card';
import { Glass, GlassIconButton, HeaderProfileButton } from '@/components/glass';
import { Screen } from '@/components/halo';
import { IconButton } from '@/components/icon-button';
import { ScreenHeader, useHeaderScroll } from '@/components/screen-header';
import { SectionHeader } from '@/components/section-header';
import { Text } from '@/components/text';
import { books, people } from '@/data/mock';
import { useTabBarSpace } from '@/navigation/tab-bar';
import type { RootStackParamList } from '@/navigation/types';
import { colors, layout } from '@/theme';

const forYouBooks = [
  { book: books.fondation, rating: '4,4' },
  { book: books['monde-sophie'], rating: '4,2' },
  { book: books['systeme-1-2'], rating: '4,1' },
  { book: books.etranger, rating: '4,5' },
];

const followingBooks = [
  { book: books['pain-nu'], rating: '4,6' },
  { book: books['nuit-sacree'], rating: '4,3' },
  { book: books.dune, rating: '4,7' },
  { book: books.solaris, rating: '4,4' },
];

export function HomeScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const insets = useSafeAreaInsets();
  const tabBarSpace = useTabBarSpace();
  const { scrollY, scrollHandler, headerSpace } = useHeaderScroll(false);

  const [activeTab, setActiveTab] = useState<'pour-toi' | 'abonnements'>('pour-toi');
  const [feedMenuOpen, setFeedMenuOpen] = useState(false);
  const [postMenuOpen, setPostMenuOpen] = useState(false);
  const [postHidden, setPostHidden] = useState(false);
  const [liked, setLiked] = useState(false);
  const [bookmarked, setBookmarked] = useState(false);

  const visibleBooks = activeTab === 'pour-toi' ? forYouBooks : followingBooks;

  const yassine = people.yassine;
  const reviewBook = books['chanson-douce'];

  return (
    <Screen halo="top">
      {/* En-tête fixe : logo circulaire (menu Pour toi / Abonnements) + boutons vitrés séparés. */}
      <ScreenHeader scrollY={scrollY} style={{ justifyContent: 'space-between' }}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Changer de fil : Pour toi ou Abonnements"
          onPress={() => setFeedMenuOpen((prev) => !prev)}
          style={({ pressed }) => ({ opacity: pressed ? 0.7 : 1 })}
        >
          <Glass radius={22} style={styles.logoButton}>
            <WarakLogo size={24} />
          </Glass>
        </Pressable>

        <View style={styles.headerActions}>
          <GlassIconButton
            icon={Search}
            accessibilityLabel="Explorer"
            onPress={() => navigation.navigate('Tabs', { screen: 'Explorer' })}
          />
          <HeaderProfileButton />
        </View>
      </ScreenHeader>

      <Modal
        visible={feedMenuOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setFeedMenuOpen(false)}
      >
        <Pressable style={styles.menuBackdrop} onPress={() => setFeedMenuOpen(false)}>
          <View style={[styles.menuAnchor, { top: headerSpace + 4, left: layout.screenMargin + insets.left }]}>
            <Glass radius={20} strong style={styles.menuCard}>
              {(
                [
                  { value: 'pour-toi', label: 'Pour toi' },
                  { value: 'abonnements', label: 'Abonnements' },
                ] as const
              ).map((option, idx) => {
                const selected = activeTab === option.value;
                return (
                  <Pressable
                    key={option.value}
                    accessibilityRole="menuitem"
                    accessibilityState={{ selected }}
                    onPress={() => {
                      setActiveTab(option.value);
                      setFeedMenuOpen(false);
                    }}
                    style={({ pressed }) => [
                      styles.menuItem,
                      idx > 0 && styles.menuItemBorder,
                      { opacity: pressed ? 0.65 : 1 },
                    ]}
                  >
                    <Text
                      variant="bodyStrong"
                      color={selected ? colors.lavender : colors.ink}
                    >
                      {option.label}
                    </Text>
                    {selected ? <Check size={17} color={colors.lavender} strokeWidth={2.4} /> : null}
                  </Pressable>
                );
              })}
            </Glass>
          </View>
        </Pressable>
      </Modal>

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

        {/* Section « Choisis pour toi » ou « Abonnements » */}
        <View style={styles.section}>
          <SectionHeader
            title={activeTab === 'pour-toi' ? 'Choisis pour toi' : 'Abonnements'}
            actionLabel="Voir tout"
            onAction={() => navigation.navigate('Tabs', { screen: 'Explorer' })}
          />
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.booksScroll}>
            {visibleBooks.map(({ book, rating }) => (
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
                <View style={styles.ratingRow}>
                  <Star size={13} color={colors.note} fill={colors.note} />
                  <Text variant="caption" weight="medium" color={colors.ink2}>
                    {rating}
                  </Text>
                </View>
              </Pressable>
            ))}
          </ScrollView>
        </View>

        {/* Post du fil d'actualité : Yassine El Amrani */}
        {!postHidden ? (
        <View style={styles.section}>
          <Card
            onPress={() => navigation.navigate('Avis', { bookId: reviewBook.id })}
            accessibilityLabel="Voir l'avis de Yassine El Amrani"
            style={styles.postCard}>
            {/* Header du post */}
            <View style={styles.postHeader}>
              <View style={styles.postAuthor}>
                <Avatar initials={yassine.initials} tone={yassine.tone} size={40} />
                <View>
                  <Text variant="bodyStrong">{yassine.name}</Text>
                  <Text variant="caption" color={colors.ink3}>
                    Lecteur de SF · il y a 2 h
                  </Text>
                </View>
              </View>
              <IconButton
                icon={MoreHorizontal}
                variant="plain"
                iconSize={18}
                accessibilityLabel="Options"
                onPress={() => setPostMenuOpen(true)}
              />
            </View>

            {/* Fiche livre miniature */}
            <View style={styles.miniBookRow}>
              <BookCover book={reviewBook} width={42} height={60} showText={false} />
              <View style={styles.miniBookMeta}>
                <Text variant="bodyStrong" numberOfLines={1}>
                  {reviewBook.title}
                </Text>
                <Text variant="caption" color={colors.ink2}>
                  {reviewBook.author}
                </Text>
                <View style={styles.miniRating}>
                  <Star size={12} color={colors.note} fill={colors.note} />
                  <Text variant="caption" weight="semibold" color={colors.note}>
                    4/5
                  </Text>
                </View>
              </View>
            </View>

            {/* Extrait de l'avis */}
            <Text variant="body" color={colors.ink} style={styles.postQuote}>
              Un thriller domestique glaçant. Slimani installe le malaise dès la première phrase et
              ne lâche plus le lecteur jusqu'à la dernière page.
            </Text>

            {/* Actions du post */}
            <View style={styles.postActions}>
              <View style={styles.leftActions}>
                <Pressable
                  onPress={() => setLiked((prev) => !prev)}
                  style={styles.actionBtn}
                  accessibilityRole="button">
                  <Heart
                    size={18}
                    color={liked ? colors.like : colors.ink3}
                    fill={liked ? colors.like : 'none'}
                  />
                  <Text variant="caption" weight="medium" color={liked ? colors.like : colors.ink2}>
                    {liked ? '129' : '128'}
                  </Text>
                </Pressable>

                <View style={styles.actionBtn}>
                  <MessageCircle size={18} color={colors.ink3} />
                  <Text variant="caption" weight="medium" color={colors.ink2}>
                    24
                  </Text>
                </View>
              </View>

              <Pressable
                onPress={() => setBookmarked((prev) => !prev)}
                accessibilityRole="button"
                accessibilityLabel="Enregistrer">
                <Bookmark
                  size={18}
                  color={bookmarked ? colors.lavender : colors.ink3}
                  fill={bookmarked ? colors.lavender : 'none'}
                />
              </Pressable>
            </View>
          </Card>
        </View>
        ) : null}

        {/* Carte article */}
        <View style={styles.section}>
          <Card
            onPress={() => navigation.navigate('Livre', { bookId: 'etranger' })}
            accessibilityLabel="Lire l'article sur Camus"
            style={styles.articleCard}>
            <View style={styles.articleBadge}>
              <FileText size={13} color={colors.online} />
              <Text variant="overline" color={colors.online}>
                ARTICLE · 5 MIN
              </Text>
            </View>
            <Text variant="headline" style={styles.articleTitle}>
              Pourquoi relire Camus à trente ans
            </Text>
          </Card>
        </View>
      </Animated.ScrollView>

      <Modal visible={postMenuOpen} transparent animationType="fade" onRequestClose={() => setPostMenuOpen(false)}>
        <Pressable
          style={{ flex: 1, justifyContent: 'flex-end', padding: layout.screenMargin, paddingBottom: Math.max(insets.bottom, 20), backgroundColor: 'rgba(8,7,13,0.65)' }}
          onPress={() => setPostMenuOpen(false)}
        >
          <Glass radius={24} strong style={{ paddingVertical: 6 }}>
            <Pressable
              onPress={() => {
                setPostMenuOpen(false);
                Share.share({ message: `Avis de ${yassine.name} sur « ${reviewBook.title} » sur Warak` });
              }}
              style={{ paddingHorizontal: 20, paddingVertical: 15 }}
            >
              <Text variant="bodyStrong">Partager la publication</Text>
            </Pressable>
            <Pressable
              onPress={() => {
                setBookmarked((prev) => !prev);
                setPostMenuOpen(false);
              }}
              style={{ paddingHorizontal: 20, paddingVertical: 15, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.line }}
            >
              <Text variant="bodyStrong">{bookmarked ? 'Retirer des enregistrés' : 'Enregistrer'}</Text>
            </Pressable>
            <Pressable
              onPress={() => {
                setPostHidden(true);
                setPostMenuOpen(false);
              }}
              style={{ paddingHorizontal: 20, paddingVertical: 15, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.line }}
            >
              <Text variant="bodyStrong" color={colors.like}>
                Masquer cette publication
              </Text>
            </Pressable>
          </Glass>
        </Pressable>
      </Modal>
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingTop: 12,
  },

  profileBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  userName: {
    lineHeight: 22,
  },
  bellWrapper: {
    position: 'relative',
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  logoButton: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  menuBackdrop: {
    flex: 1,
  },
  menuAnchor: {
    position: 'absolute',
    width: 210,
  },
  menuCard: {
    paddingVertical: 4,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 13,
  },
  menuItemBorder: {
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.line,
  },
  unreadDot: {
    position: 'absolute',
    top: 9,
    right: 10,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.like,
    borderWidth: 1.5,
    borderColor: colors.bg,
  },
  tabsRow: {
    paddingHorizontal: layout.screenMargin,
    marginBottom: 16,
  },
  section: {
    marginBottom: 24,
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
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 3,
  },
  postCard: {
    marginHorizontal: layout.screenMargin,
    gap: 14,
  },
  postHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  postAuthor: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  miniBookRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: colors.surfaceRaised,
    borderRadius: 12,
    padding: 8,
  },
  miniBookMeta: {
    flex: 1,
    gap: 3,
  },
  miniRating: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 2,
  },
  postQuote: {
    lineHeight: 22,
  },
  postActions: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 6,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.line,
  },
  leftActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 18,
  },
  actionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 4,
  },
  articleCard: {
    marginHorizontal: layout.screenMargin,
    gap: 8,
  },
  articleBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  articleTitle: {
    fontSize: 18,
    lineHeight: 22,
  },
});
