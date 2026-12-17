import { useState } from 'react';
import {
  Alert,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  Share,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';
import { KeyboardAvoidingView } from 'react-native-keyboard-controller';
import { useNavigation, useRoute } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import Animated from 'react-native-reanimated';
import {
  Bookmark,
  ChevronLeft,
  Heart,
  MessageCircle,
  MoreHorizontal,
  SendHorizontal,
  Share2,
  Star,
} from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Avatar } from '@/components/avatar';
import { BookCover } from '@/components/book-cover';
import { Card } from '@/components/card';
import { Glass, GlassIconButton } from '@/components/glass';
import { Screen } from '@/components/halo';
import { IconButton } from '@/components/icon-button';
import { ScreenHeader, useHeaderScroll } from '@/components/screen-header';
import { Text } from '@/components/text';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { Text as UIText } from '@/components/ui/text';
import { books, ME, people } from '@/data/mock';
import { useProfile } from '@/data/profile-store';
import { useReviews } from '@/data/reviews-store';
import { useAppTheme } from '@/data/theme-store';
import type { RootStackParamList } from '@/navigation/types';
import { colors, sans, layout, radius } from '@/theme';

export function ReviewScreen() {
  const navigation = useNavigation();
  const route = useRoute<NativeStackScreenProps<RootStackParamList, 'Avis'>['route']>();
  const insets = useSafeAreaInsets();
  const { palette } = useAppTheme();
  const { displayName, initials: myInitials, avatarUri: myAvatarUri, isFollowing: checkFollowing, toggleFollow } = useProfile();
  const { reviews, likedIds, bookmarkedIds, toggleLike, toggleBookmark, addComment } = useReviews();
  const { scrollY, scrollHandler, headerSpace } = useHeaderScroll();

  const [optionsOpen, setOptionsOpen] = useState(false);
  const [commentText, setCommentText] = useState('');

  const review =
    reviews.find((r) => r.id === route.params?.reviewId) ??
    reviews.find((r) => r.bookId === route.params?.bookId) ??
    reviews[0];
  const author = people[review.authorId];
  const isMe = review.authorId === ME;
  const isFollowing = checkFollowing(review.authorId);
  const authorDisplay = isMe ? (review.authorName ?? displayName) : author.name;
  const book = books[route.params?.bookId ?? review.bookId] ?? books[review.bookId];
  const liked = likedIds.includes(review.id);
  const bookmarked = bookmarkedIds.includes(review.id);
  const commentsList = review.comments;

  const handleShare = () =>
    Share.share({
      message: `Avis de ${authorDisplay} sur « ${book.title} » sur Warak`,
    });

  const handleSendComment = () => {
    if (!commentText.trim()) return;
    addComment(review.id, {
      author: displayName,
      initials: myInitials,
      tone: 'maghreb',
      text: commentText.trim(),
    });
    setCommentText('');
  };

  return (
    <Screen halo="top">
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={{ flex: 1 }}>
          <ScreenHeader scrollY={scrollY} style={{ justifyContent: 'space-between' }}>
            <GlassIconButton
              icon={ChevronLeft}
              iconSize={22}
              accessibilityLabel="Retour"
              onPress={() => navigation.goBack()}
            />
            <Text variant="headline" style={styles.navTitle}>
              Avis
            </Text>
            <GlassIconButton
              icon={MoreHorizontal}
              iconSize={20}
              accessibilityLabel="Options"
              onPress={() => setOptionsOpen(true)}
            />
          </ScreenHeader>

          <Animated.ScrollView
            onScroll={scrollHandler}
            scrollEventThrottle={16}
            scrollIndicatorInsets={{ top: headerSpace }}
            contentContainerStyle={[
              styles.container,
              {
                paddingTop: headerSpace + 10,
                paddingBottom: Math.max(insets.bottom, 16) + 90,
                paddingLeft: layout.screenMargin + insets.left,
                paddingRight: layout.screenMargin + insets.right,
              },
            ]}
            showsVerticalScrollIndicator={false}
          >

            {/* Auteur du post */}
            <View style={styles.authorRow}>
              <Pressable
                style={styles.authorMeta}
                onPress={() =>
                  isMe
                    ? navigation.navigate('Profil')
                    : navigation.navigate('Lecteur', { personId: review.authorId })
                }
                accessibilityRole="button"
                accessibilityLabel={`Voir le profil de ${authorDisplay}`}
              >
                <Avatar
                  initials={isMe ? myInitials : author.initials}
                  imageUri={isMe ? myAvatarUri : undefined}
                  tone={author.tone}
                  size={46}
                />
                <View>
                  <Text variant="bodyStrong">{authorDisplay}</Text>
                  <Text variant="caption" color={colors.ink3}>
                    {review.role} · {review.time}
                  </Text>
                </View>
              </Pressable>
              {!isMe ? (
                <Button
                  size="sm"
                  variant={isFollowing ? 'outline' : 'secondary'}
                  onPress={() => toggleFollow(review.authorId)}
                  accessibilityLabel="Suivre l'auteur"
                >
                  <UIText>{isFollowing ? 'Abonné' : 'Suivre'}</UIText>
                </Button>
              ) : null}
            </View>

            {/* Fiche miniature du livre */}
            <Card
              style={styles.bookCard}
              onPress={() => navigation.navigate('Livre', { bookId: book.id })}
              accessibilityLabel={`Ouvrir la fiche de ${book.title}`}
            >
              <BookCover book={book} width={44} height={64} showText={false} />
              <View style={styles.bookInfo}>
                <Text variant="bodyStrong" numberOfLines={1}>
                  {book.title}
                </Text>
                <Text variant="caption" color={colors.ink2}>
                  {book.author}
                </Text>
                <View style={styles.ratingRow}>
                  {[1, 2, 3, 4, 5].map((s) => (
                    <Star
                      key={s}
                      size={13}
                      color={s <= review.rating ? colors.note : colors.ink3}
                      fill={s <= review.rating ? colors.note : 'none'}
                    />
                  ))}
                  <Text variant="caption" weight="semibold" color={colors.note} style={{ marginLeft: 4 }}>
                    {review.ratingLabel}
                  </Text>
                </View>
              </View>
            </Card>

            {/* Titre et corps de l'avis */}
            <View style={styles.reviewContent}>
              <Text variant="title" style={styles.reviewHeadline}>
                {review.headline}
              </Text>
              <Text variant="body" color={colors.ink} style={styles.reviewBody}>
                {review.excerpt}
              </Text>
            </View>

            {/* Catégories de l'avis */}
            <View style={styles.tagsRow}>
              {review.themes.map((tag) => (
                <Badge key={tag} variant="secondary">
                  <UIText className="text-[#2DD4BF]">{tag}</UIText>
                </Badge>
              ))}
            </View>

            <Separator />

            {/* Barre de stats sociales */}
            <View style={styles.socialBar}>
              <View style={styles.socialLeft}>
                <Pressable
                  onPress={() => toggleLike(review.id)}
                  style={styles.socialAction}
                  accessibilityRole="button"
                >
                  <Heart
                    size={20}
                    color={liked ? colors.like : palette.ink}
                    fill={liked ? colors.like : 'none'}
                  />
                  <Text variant="bodySm" weight="medium" color={liked ? colors.like : colors.ink}>
                    {review.likes + (liked ? 1 : 0)}
                  </Text>
                </Pressable>

                <View style={styles.socialAction}>
                  <MessageCircle size={20} color={colors.ink} />
                  <Text variant="bodySm" weight="medium" color={colors.ink}>
                    {commentsList.length}
                  </Text>
                </View>

                <IconButton
                  icon={Share2}
                  variant="plain"
                  iconSize={20}
                  accessibilityLabel="Partager"
                  onPress={handleShare}
                />
              </View>

              <Pressable
                onPress={() => toggleBookmark(review.id)}
                accessibilityRole="button"
                accessibilityLabel="Enregistrer"
              >
                <Bookmark
                  size={20}
                  color={bookmarked ? colors.lavender : colors.ink}
                  fill={bookmarked ? colors.lavender : 'none'}
                />
              </Pressable>
            </View>

            {/* En-tête des commentaires */}
            <View style={styles.commentsHeader}>
              <Text variant="headline" style={styles.commentsTitle}>
                {`Commentaires · ${commentsList.length}`}
              </Text>
              <Text variant="caption" color={colors.ink3}>
                Récents
              </Text>
            </View>

            {/* Liste des commentaires */}
            <View style={styles.commentsList}>
              {commentsList.map((c) => (
                <View key={c.id} style={styles.commentItem}>
                  <Avatar initials={c.initials} tone={c.tone} size={36} />
                  <View style={styles.commentBubble}>
                    <View style={styles.commentMeta}>
                      <Text variant="bodyStrong">{c.author}</Text>
                      <Text variant="caption" color={colors.ink3}>
                        {` · ${c.time}`}
                      </Text>
                    </View>
                    <Text variant="bodySm" color={colors.ink2} style={styles.commentText}>
                      {c.text}
                    </Text>
                  </View>
                </View>
              ))}
            </View>
          </Animated.ScrollView>

          {/* Champ de commentaire fixé en bas */}
          <View
            style={[
              styles.bottomCommentBar,
              {
                paddingBottom: Math.max(insets.bottom, 12),
                backgroundColor: palette.bg,
                borderTopColor: palette.line,
              },
            ]}
          >
            <View
              style={[
                styles.commentInputWrap,
                { backgroundColor: palette.surface, borderColor: palette.line },
              ]}
            >
              <TextInput
                value={commentText}
                onChangeText={setCommentText}
                placeholder="Ajouter un commentaire..."
                placeholderTextColor={palette.ink3}
                style={[styles.commentInput, { color: palette.ink }]}
                keyboardAppearance={palette.isDark ? 'dark' : 'light'}
              />
            </View>
            <Pressable
              onPress={handleSendComment}
              disabled={!commentText.trim()}
              accessibilityRole="button"
              accessibilityLabel="Envoyer le commentaire"
              style={[
                styles.sendBtn,
                { opacity: commentText.trim() ? 1 : 0.4 },
              ]}
            >
              <SendHorizontal size={18} color={colors.onAccent} />
            </Pressable>
          </View>
        </View>
      </KeyboardAvoidingView>

      <Modal visible={optionsOpen} transparent animationType="fade" onRequestClose={() => setOptionsOpen(false)}>
        <Pressable
          style={{ flex: 1, justifyContent: 'flex-end', padding: layout.screenMargin, paddingBottom: Math.max(insets.bottom, 20), backgroundColor: 'rgba(8,7,13,0.65)' }}
          onPress={() => setOptionsOpen(false)}
        >
          <Glass radius={24} strong style={{ paddingVertical: 6 }}>
            <Pressable
              onPress={() => {
                setOptionsOpen(false);
                handleShare();
              }}
              style={{ paddingHorizontal: 20, paddingVertical: 15 }}
            >
              <Text variant="bodyStrong">Partager l'avis</Text>
            </Pressable>
            <Pressable
              onPress={() => {
                toggleBookmark(review.id);
                setOptionsOpen(false);
              }}
              style={{ paddingHorizontal: 20, paddingVertical: 15, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.line }}
            >
              <Text variant="bodyStrong">{bookmarked ? 'Retirer des enregistrés' : 'Enregistrer cet avis'}</Text>
            </Pressable>
            <Pressable
              onPress={() => {
                setOptionsOpen(false);
                Alert.alert('Signalement', 'Merci, cet avis a été signalé à la modération.');
              }}
              style={{ paddingHorizontal: 20, paddingVertical: 15, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.line }}
            >
              <Text variant="bodyStrong" color={colors.like}>
                Signaler cet avis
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
    paddingHorizontal: layout.screenMargin,
    gap: 16,
  },
  navRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  navTitle: {
    fontSize: 18,
    lineHeight: 22,
  },
  authorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  authorMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  bookCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 10,
  },
  bookInfo: {
    flex: 1,
    gap: 2,
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    marginTop: 4,
  },
  reviewContent: {
    gap: 12,
    marginTop: 4,
  },
  reviewHeadline: {
    fontSize: 22,
    lineHeight: 28,
  },
  reviewBody: {
    lineHeight: 24,
  },
  tagsRow: {
    flexDirection: 'row',
    gap: 8,
  },
  tagPill: {
    backgroundColor: colors.surfaceRaised,
    borderRadius: radius.pill,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderColor: colors.line,
    borderWidth: 1,
  },
  socialBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderColor: colors.line,
  },
  socialLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 20,
  },
  socialAction: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  commentsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 6,
  },
  commentsTitle: {
    fontSize: 18,
  },
  commentsList: {
    gap: 14,
  },
  commentItem: {
    flexDirection: 'row',
    gap: 10,
    alignItems: 'flex-start',
  },
  commentBubble: {
    flex: 1,
    backgroundColor: colors.surface,
    borderRadius: 14,
    padding: 12,
    gap: 4,
  },
  commentMeta: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  commentText: {
    lineHeight: 20,
  },
  bottomCommentBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingTop: 10,
    paddingHorizontal: layout.screenMargin,
    backgroundColor: colors.bar,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.line,
  },
  commentInputWrap: {
    flex: 1,
    backgroundColor: colors.surface,
    borderColor: colors.line,
    borderWidth: 1,
    borderRadius: 24,
    height: 46,
    paddingHorizontal: 16,
    justifyContent: 'center',
  },
  commentInput: {
    ...sans.regular,
    fontSize: 15,
    color: colors.ink,
  },
  sendBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.lavender,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
