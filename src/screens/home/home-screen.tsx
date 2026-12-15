import { useState } from 'react';
import { Modal, Pressable, ScrollView, Share, StyleSheet, View } from 'react-native';
import Animated from 'react-native-reanimated';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  Bookmark,
  Check,
  Heart,
  MessageCircle,
  MoreHorizontal,
  Search,
  Star,
} from 'lucide-react-native';

import { AddPassageModal } from '@/components/add-passage-modal';
import { Avatar } from '@/components/avatar';
import { BookCover } from '@/components/book-cover';
import { WarakLogo } from '@/components/brand-header';
import { Card } from '@/components/card';
import { Glass, GlassIconButton, HeaderProfileButton } from '@/components/glass';
import { Screen } from '@/components/halo';
import { IconButton } from '@/components/icon-button';
import { PassageViewerModal } from '@/components/passage-viewer-modal';
import { PassagesStrip } from '@/components/passages-strip';
import { ScreenHeader, useHeaderScroll } from '@/components/screen-header';
import { SectionHeader } from '@/components/section-header';
import { Text } from '@/components/text';
import { books, people } from '@/data/mock';
import { useTabBarSpace } from '@/navigation/tab-bar';
import type { RootStackParamList } from '@/navigation/types';
import { colors, layout, type Category } from '@/theme';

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

type FeedPost = {
  id: string;
  authorId: keyof typeof people;
  role: string;
  time: string;
  bookId: keyof typeof books;
  rating: string;
  excerpt: string;
  likes: number;
  comments: number;
  feed: 'pour-toi' | 'abonnements' | 'both';
};

const FEED_POSTS: FeedPost[] = [
  {
    id: 'post-1',
    authorId: 'yassine',
    role: 'Lecteur de SF',
    time: 'il y a 2 h',
    bookId: 'chanson-douce',
    rating: '4/5',
    excerpt:
      'Un thriller domestique glaçant. Slimani installe le malaise dès la première phrase et ne lâche plus le lecteur jusqu’à la dernière page.',
    likes: 128,
    comments: 24,
    feed: 'both',
  },
  {
    id: 'post-2',
    authorId: 'imane',
    role: 'Club Plumes du Maghreb',
    time: 'il y a 3 h',
    bookId: 'pain-nu',
    rating: '5/5',
    excerpt:
      'Une écriture brute, sincère et sans détour. Choukri raconte Tanger et la survie avec une humanité qui reste longtemps après avoir fermé le livre.',
    likes: 94,
    comments: 18,
    feed: 'both',
  },
  {
    id: 'post-3',
    authorId: 'karim',
    role: 'Les Nuits de la SF',
    time: 'il y a 5 h',
    bookId: 'fondation',
    rating: '4,5/5',
    excerpt:
      'Asimov transforme la politique galactique en partie d’échecs passionnante. Chaque nouvelle crise de la psychohistoire donne envie d’enchaîner le chapitre suivant.',
    likes: 76,
    comments: 15,
    feed: 'pour-toi',
  },
  {
    id: 'post-4',
    authorId: 'nora',
    role: 'Philo du dimanche',
    time: 'il y a 6 h',
    bookId: 'monde-sophie',
    rating: '4,5/5',
    excerpt:
      'La meilleure porte d’entrée vers l’histoire de la philosophie. On apprend sans jamais sentir le poids d’un manuel, porté par le mystère des lettres.',
    likes: 63,
    comments: 11,
    feed: 'both',
  },
  {
    id: 'post-5',
    authorId: 'omar',
    role: 'Classiques à voix haute',
    time: 'hier',
    bookId: 'etranger',
    rating: '5/5',
    excerpt:
      'Relu dix ans plus tard : les phrases courtes de Camus frappent encore plus fort. L’absurde n’a jamais été aussi lumineux et dérangeant à la fois.',
    likes: 112,
    comments: 29,
    feed: 'pour-toi',
  },
  {
    id: 'post-6',
    authorId: 'lina',
    role: 'Psycho et lecture',
    time: 'hier',
    bookId: 'systeme-1-2',
    rating: '4/5',
    excerpt:
      'Impossible de prendre une décision de la même façon après avoir lu Kahneman. Les chapitres sur les biais cognitifs méritent d’être annotés page par page.',
    likes: 85,
    comments: 19,
    feed: 'abonnements',
  },
];

export function HomeScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const insets = useSafeAreaInsets();
  const tabBarSpace = useTabBarSpace();
  const { scrollY, scrollHandler, headerSpace } = useHeaderScroll(false);

  const [activeTab, setActiveTab] = useState<'pour-toi' | 'abonnements'>('pour-toi');
  const [feedMenuOpen, setFeedMenuOpen] = useState(false);
  const [menuPostId, setMenuPostId] = useState<string | null>(null);
  const [hiddenPostIds, setHiddenPostIds] = useState<string[]>([]);
  const [mutedCategories, setMutedCategories] = useState<Category[]>([]);
  const [lastMutedCategory, setLastMutedCategory] = useState<Category | null>(null);
  const [likedPostIds, setLikedPostIds] = useState<string[]>([]);
  const [bookmarkedPostIds, setBookmarkedPostIds] = useState<string[]>([]);
  const [activePassageGroup, setActivePassageGroup] = useState<number | null>(null);
  const [addPassageOpen, setAddPassageOpen] = useState(false);

  const visibleBooks = activeTab === 'pour-toi' ? forYouBooks : followingBooks;
  const visiblePosts = FEED_POSTS.filter(
    (p) =>
      !hiddenPostIds.includes(p.id) &&
      !mutedCategories.includes(books[p.bookId].category) &&
      (p.feed === 'both' || p.feed === activeTab),
  );
  const menuPost = FEED_POSTS.find((p) => p.id === menuPostId);

  const togglePostLike = (id: string) =>
    setLikedPostIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  const togglePostBookmark = (id: string) =>
    setBookmarkedPostIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));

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
            onPress={() => navigation.navigate('Explorer')}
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

        {/* Bandeau « Passages » (citations & extraits des clubs et lecteurs suivis) */}
        <View style={styles.passagesWrap}>
          <PassagesStrip
            onOpenGroup={(index) => setActivePassageGroup(index)}
            onAddPassage={() => setAddPassageOpen(true)}
          />
        </View>

        {/* Section « Choisis pour toi » ou « Abonnements » */}
        <View style={styles.section}>
          <SectionHeader
            title={activeTab === 'pour-toi' ? 'Choisis pour toi' : 'Abonnements'}
            actionLabel="Voir tout"
            onAction={() => navigation.navigate('Explorer')}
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

        {/* Retour visuel après « Pas intéressé » avec option d'annulation */}
        {lastMutedCategory ? (
          <View style={styles.section}>
            <Glass radius={18} style={styles.undoBanner}>
              <Text variant="caption" color={colors.ink2} style={{ flex: 1 }}>
                Nous ne te montrerons plus de publications similaires.
              </Text>
              <Pressable
                onPress={() => {
                  setMutedCategories((prev) => prev.filter((c) => c !== lastMutedCategory));
                  setHiddenPostIds((prev) => prev.slice(0, -1));
                  setLastMutedCategory(null);
                }}
                hitSlop={8}
              >
                <Text variant="label" weight="semibold" color={colors.lavender}>
                  Annuler
                </Text>
              </Pressable>
            </Glass>
          </View>
        ) : null}

        {/* Fil d'actualité : avis de la communauté */}
        {visiblePosts.map((post) => {
          const author = people[post.authorId];
          const postBook = books[post.bookId];
          const isLiked = likedPostIds.includes(post.id);
          const isSaved = bookmarkedPostIds.includes(post.id);

          return (
            <View key={post.id} style={styles.section}>
              <Card
                onPress={() => navigation.navigate('Avis', { bookId: postBook.id })}
                accessibilityLabel={`Voir l'avis de ${author.name}`}
                style={styles.postCard}>
                {/* Header du post */}
                <View style={styles.postHeader}>
                  <View style={styles.postAuthor}>
                    <Avatar initials={author.initials} tone={author.tone} size={40} />
                    <View>
                      <Text variant="bodyStrong">{author.name}</Text>
                      <Text variant="caption" color={colors.ink3}>
                        {post.role} · {post.time}
                      </Text>
                    </View>
                  </View>
                  <IconButton
                    icon={MoreHorizontal}
                    variant="plain"
                    iconSize={18}
                    accessibilityLabel="Options"
                    onPress={() => setMenuPostId(post.id)}
                  />
                </View>

                {/* Fiche livre miniature */}
                <View style={styles.miniBookRow}>
                  <BookCover book={postBook} width={42} height={60} showText={false} />
                  <View style={styles.miniBookMeta}>
                    <Text variant="bodyStrong" numberOfLines={1}>
                      {postBook.title}
                    </Text>
                    <Text variant="caption" color={colors.ink2}>
                      {postBook.author}
                    </Text>
                    <View style={styles.miniRating}>
                      <Star size={12} color={colors.note} fill={colors.note} />
                      <Text variant="caption" weight="semibold" color={colors.note}>
                        {post.rating}
                      </Text>
                    </View>
                  </View>
                </View>

                {/* Extrait de l'avis */}
                <Text variant="body" color={colors.ink} style={styles.postQuote}>
                  {post.excerpt}
                </Text>

                {/* Actions du post */}
                <View style={styles.postActions}>
                  <View style={styles.leftActions}>
                    <Pressable
                      onPress={() => togglePostLike(post.id)}
                      style={styles.actionBtn}
                      accessibilityRole="button">
                      <Heart
                        size={18}
                        color={isLiked ? colors.like : colors.ink3}
                        fill={isLiked ? colors.like : 'none'}
                      />
                      <Text variant="caption" weight="medium" color={isLiked ? colors.like : colors.ink2}>
                        {post.likes + (isLiked ? 1 : 0)}
                      </Text>
                    </Pressable>

                    <View style={styles.actionBtn}>
                      <MessageCircle size={18} color={colors.ink3} />
                      <Text variant="caption" weight="medium" color={colors.ink2}>
                        {post.comments}
                      </Text>
                    </View>
                  </View>

                  <Pressable
                    onPress={() => togglePostBookmark(post.id)}
                    accessibilityRole="button"
                    accessibilityLabel="Enregistrer">
                    <Bookmark
                      size={18}
                      color={isSaved ? colors.lavender : colors.ink3}
                      fill={isSaved ? colors.lavender : 'none'}
                    />
                  </Pressable>
                </View>
              </Card>
            </View>
          );
        })}
      </Animated.ScrollView>

      <Modal visible={menuPost !== undefined} transparent animationType="fade" onRequestClose={() => setMenuPostId(null)}>
        <Pressable
          style={{ flex: 1, justifyContent: 'flex-end', padding: layout.screenMargin, paddingBottom: Math.max(insets.bottom, 20), backgroundColor: 'rgba(8,7,13,0.65)' }}
          onPress={() => setMenuPostId(null)}
        >
          {menuPost ? (
            <Glass radius={24} strong style={{ paddingVertical: 6 }}>
              <Pressable
                onPress={() => {
                  const author = people[menuPost.authorId];
                  const postBook = books[menuPost.bookId];
                  setMenuPostId(null);
                  Share.share({ message: `Avis de ${author.name} sur « ${postBook.title} » sur Warak` });
                }}
                style={{ paddingHorizontal: 20, paddingVertical: 15 }}
              >
                <Text variant="bodyStrong">Partager la publication</Text>
              </Pressable>
              <Pressable
                onPress={() => {
                  togglePostBookmark(menuPost.id);
                  setMenuPostId(null);
                }}
                style={{ paddingHorizontal: 20, paddingVertical: 15, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.line }}
              >
                <Text variant="bodyStrong">
                  {bookmarkedPostIds.includes(menuPost.id) ? 'Retirer des enregistrés' : 'Enregistrer'}
                </Text>
              </Pressable>
              <Pressable
                onPress={() => {
                  const category = books[menuPost.bookId].category;
                  setHiddenPostIds((prev) => [...prev, menuPost.id]);
                  setMutedCategories((prev) => (prev.includes(category) ? prev : [...prev, category]));
                  setLastMutedCategory(category);
                  setMenuPostId(null);
                }}
                style={{ paddingHorizontal: 20, paddingVertical: 15, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.line }}
              >
                <Text variant="bodyStrong" color={colors.like}>
                  Pas intéressé
                </Text>
                <Text variant="caption" color={colors.ink3} style={{ marginTop: 2 }}>
                  Ne plus afficher de publications similaires
                </Text>
              </Pressable>
            </Glass>
          ) : null}
        </Pressable>
      </Modal>
      <PassageViewerModal
        groupIndex={activePassageGroup}
        onClose={() => setActivePassageGroup(null)}
        onOpenBook={(bookId) => navigation.navigate('Livre', { bookId })}
      />

      <AddPassageModal
        visible={addPassageOpen}
        onClose={() => setAddPassageOpen(false)}
        onCreated={(groupIndex) => setActivePassageGroup(groupIndex)}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingTop: 12,
  },
  passagesWrap: {
    marginBottom: 18,
  },
  undoBanner: {
    marginHorizontal: layout.screenMargin,
    paddingHorizontal: 16,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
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
