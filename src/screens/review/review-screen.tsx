import { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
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
import { Screen } from '@/components/halo';
import { IconButton } from '@/components/icon-button';
import { Text } from '@/components/text';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { Text as UIText } from '@/components/ui/text';
import { books, people } from '@/data/mock';
import { colors, fonts, layout, radius, type Category } from '@/theme';

type CommentItem = {
  id: string;
  author: string;
  time: string;
  initials: string;
  tone: Category;
  text: string;
};

export function ReviewScreen() {
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();

  const [isFollowing, setIsFollowing] = useState(false);
  const [liked, setLiked] = useState(false);
  const [bookmarked, setBookmarked] = useState(false);
  const [commentText, setCommentText] = useState('');
  const [commentsList, setCommentsList] = useState<CommentItem[]>([
    {
      id: '1',
      author: 'Imane K.',
      time: '12 min',
      initials: 'IK',
      tone: 'psycho',
      text: "Exactement ça ! Cette première page m'a glacée, je n'ai pas pu m'arrêter.",
    },
    {
      id: '2',
      author: 'Karim O.',
      time: '35 min',
      initials: 'KO',
      tone: 'sf',
      text: "Tu l'as lu en combien de temps ? Je suis à la moitié et je n'ose plus le lâcher.",
    },
  ]);

  const author = people.yassine;
  const book = books['chanson-douce'];

  const handleSendComment = () => {
    if (!commentText.trim()) return;
    setCommentsList((prev) => [
      ...prev,
      {
        id: Date.now().toString(),
        author: 'Salma I.',
        time: "À l'instant",
        initials: 'SI',
        tone: 'maghreb',
        text: commentText.trim(),
      },
    ]);
    setCommentText('');
  };

  return (
    <Screen halo="top">
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={{ flex: 1 }}>
          <ScrollView
            contentContainerStyle={[
              styles.container,
              { paddingTop: Math.max(insets.top, 14), paddingBottom: 90 },
            ]}
            showsVerticalScrollIndicator={false}
          >
            {/* Barre de navigation */}
            <View style={styles.navRow}>
              <IconButton
                icon={ChevronLeft}
                variant="plain"
                iconSize={24}
                accessibilityLabel="Retour"
                onPress={() => navigation.goBack()}
              />
              <Text variant="headline" style={styles.navTitle}>
                Avis
              </Text>
              <IconButton
                icon={MoreHorizontal}
                variant="plain"
                iconSize={20}
                accessibilityLabel="Options"
              />
            </View>

            {/* Auteur du post */}
            <View style={styles.authorRow}>
              <View style={styles.authorMeta}>
                <Avatar initials={author.initials} tone={author.tone} size={46} />
                <View>
                  <Text variant="bodyStrong">{author.name}</Text>
                  <Text variant="caption" color={colors.ink3}>
                    Lecteur de SF · il y a 2 h
                  </Text>
                </View>
              </View>
              <Button
                size="sm"
                variant={isFollowing ? 'outline' : 'secondary'}
                onPress={() => setIsFollowing((prev) => !prev)}
                accessibilityLabel="Suivre l'auteur"
              >
                <UIText>{isFollowing ? 'Abonné' : 'Suivre'}</UIText>
              </Button>
            </View>

            {/* Fiche miniature du livre */}
            <Card style={styles.bookCard}>
              <BookCover book={book} width={44} height={64} showText={false} />
              <View style={styles.bookInfo}>
                <Text variant="bodyStrong" numberOfLines={1}>
                  {book.title}
                </Text>
                <Text variant="caption" color={colors.ink2}>
                  {book.author}
                </Text>
                <View style={styles.ratingRow}>
                  {[1, 2, 3, 4].map((s) => (
                    <Star key={s} size={13} color={colors.note} fill={colors.note} />
                  ))}
                  <Star size={13} color={colors.ink3} />
                  <Text variant="caption" weight="semibold" color={colors.note} style={{ marginLeft: 4 }}>
                    4/5
                  </Text>
                </View>
              </View>
            </Card>

            {/* Titre et corps de l'avis */}
            <View style={styles.reviewContent}>
              <Text variant="title" style={styles.reviewHeadline}>
                {"Le malaise s'installe dès la première phrase"}
              </Text>
              <Text variant="body" color={colors.ink} style={styles.reviewBody}>
                {"Un thriller domestique glaçant. Pas de suspense à l'ancienne : on connaît la fin, et c'est justement ce qui rend la lecture si dérangeante. Slimani ne lâche plus le lecteur. À lire d'une traite."}
              </Text>
            </View>

            {/* Catégories de l'avis */}
            <View style={styles.tagsRow}>
              <Badge variant="secondary">
                <UIText className="text-[#2DD4BF]">Psychologie</UIText>
              </Badge>
              <Badge variant="secondary">
                <UIText className="text-[#34D399]">Roman contemporain</UIText>
              </Badge>
            </View>

            <Separator />

            {/* Barre de stats sociales */}
            <View style={styles.socialBar}>
              <View style={styles.socialLeft}>
                <Pressable
                  onPress={() => setLiked((prev) => !prev)}
                  style={styles.socialAction}
                  accessibilityRole="button"
                >
                  <Heart
                    size={20}
                    color={liked ? colors.like : colors.ink}
                    fill={liked ? colors.like : 'none'}
                  />
                  <Text variant="bodySm" weight="medium" color={liked ? colors.like : colors.ink}>
                    {liked ? '129' : '128'}
                  </Text>
                </Pressable>

                <View style={styles.socialAction}>
                  <MessageCircle size={20} color={colors.ink} />
                  <Text variant="bodySm" weight="medium" color={colors.ink}>
                    {commentsList.length}
                  </Text>
                </View>

                <IconButton icon={Share2} variant="plain" iconSize={20} accessibilityLabel="Partager" />
              </View>

              <Pressable
                onPress={() => setBookmarked((prev) => !prev)}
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
          </ScrollView>

          {/* Champ de commentaire fixé en bas */}
          <View
            style={[
              styles.bottomCommentBar,
              { paddingBottom: Math.max(insets.bottom, 12) },
            ]}
          >
            <View style={styles.commentInputWrap}>
              <TextInput
                value={commentText}
                onChangeText={setCommentText}
                placeholder="Ajouter un commentaire..."
                placeholderTextColor={colors.ink3}
                style={styles.commentInput}
                keyboardAppearance="dark"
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
    fontFamily: fonts.regular,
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
