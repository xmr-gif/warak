import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Bell, Bookmark, FileText, Heart, MessageCircle, MoreHorizontal, Star } from 'lucide-react-native';

import { Avatar } from '@/components/avatar';
import { BookCover } from '@/components/book-cover';
import { Card } from '@/components/card';
import { Screen } from '@/components/halo';
import { IconButton } from '@/components/icon-button';
import { SectionHeader } from '@/components/section-header';
import { Text } from '@/components/text';
import { UnderlineTabs } from '@/components/underline-tabs';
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

export function HomeScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const tabBarSpace = useTabBarSpace();

  const [activeTab, setActiveTab] = useState<'pour-toi' | 'abonnements'>('pour-toi');
  const [liked, setLiked] = useState(false);
  const [bookmarked, setBookmarked] = useState(false);

  const salma = people.salma;
  const yassine = people.yassine;
  const reviewBook = books['chanson-douce'];

  return (
    <Screen halo="top">
      <ScrollView
        contentContainerStyle={[styles.container, { paddingBottom: tabBarSpace + 24 }]}
        showsVerticalScrollIndicator={false}
      >
        {/* En-tête : Salma + Cloche notifications */}
        <View style={styles.topHeader}>
          <Pressable
            style={styles.profileBadge}
            onPress={() => navigation.navigate('Tabs', { screen: 'Profil' })}
          >
            <Avatar initials={salma.initials} tone={salma.tone} variant="ring" size={48} />
            <View>
              <Text variant="caption" color={colors.ink3}>
                Bonsoir
              </Text>
              <Text variant="headline" style={styles.userName}>
                Salma
              </Text>
            </View>
          </Pressable>

          <View style={styles.bellWrapper}>
            <IconButton
              icon={Bell}
              variant="surface"
              iconSize={20}
              accessibilityLabel="Notifications"
              onPress={() => navigation.navigate('Notifications')}
            />
            <View style={styles.unreadDot} />
          </View>
        </View>

        {/* Onglets : Pour toi / Abonnements */}
        <View style={styles.tabsRow}>
          <UnderlineTabs
            tabs={[
              { value: 'pour-toi', label: 'Pour toi' },
              { value: 'abonnements', label: 'Abonnements' },
            ]}
            value={activeTab}
            onChange={(val) => setActiveTab(val)}
          />
        </View>

        {/* Section « Choisis pour toi » */}
        <View style={styles.section}>
          <SectionHeader
            title="Choisis pour toi"
            actionLabel="Voir tout"
            onAction={() => navigation.navigate('Tabs', { screen: 'Explorer' })}
          />
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.booksScroll}
          >
            {forYouBooks.map(({ book, rating }) => (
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
        <View style={styles.section}>
          <Card
            onPress={() => navigation.navigate('Avis', { bookId: reviewBook.id })}
            accessibilityLabel="Voir l'avis de Yassine El Amrani"
            style={styles.postCard}
          >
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
              <IconButton icon={MoreHorizontal} variant="plain" iconSize={18} accessibilityLabel="Options" />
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
              Un thriller domestique glaçant. Slimani installe le malaise dès la première phrase et ne lâche plus le lecteur jusqu'à la dernière page.
            </Text>

            {/* Actions du post */}
            <View style={styles.postActions}>
              <View style={styles.leftActions}>
                <Pressable
                  onPress={() => setLiked((prev) => !prev)}
                  style={styles.actionBtn}
                  accessibilityRole="button"
                >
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
                accessibilityLabel="Enregistrer"
              >
                <Bookmark
                  size={18}
                  color={bookmarked ? colors.lavender : colors.ink3}
                  fill={bookmarked ? colors.lavender : 'none'}
                />
              </Pressable>
            </View>
          </Card>
        </View>

        {/* Carte article */}
        <View style={styles.section}>
          <Card
            onPress={() => {}}
            accessibilityLabel="Lire l'article sur Camus"
            style={styles.articleCard}
          >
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
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingTop: 12,
  },
  topHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: layout.screenMargin,
    marginBottom: 12,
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
