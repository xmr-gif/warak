import { useState } from 'react';
import { Pressable, Share, StyleSheet, View } from 'react-native';
import Animated from 'react-native-reanimated';
import { useNavigation, useRoute } from '@react-navigation/native';
import type { NativeStackNavigationProp, NativeStackScreenProps } from '@react-navigation/native-stack';
import { Bookmark, ChevronLeft, PenLine, Share2, Star } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Avatar } from '@/components/avatar';
import { BookCover } from '@/components/book-cover';
import { Card } from '@/components/card';
import { GlassIconButton } from '@/components/glass';
import { Screen } from '@/components/halo';
import { IconButton } from '@/components/icon-button';
import { ScreenHeader, useHeaderScroll } from '@/components/screen-header';
import { SegmentedControl } from '@/components/segmented-control';
import { ProgressBar } from '@/components/progress-bar';
import { Text } from '@/components/text';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';
import { Separator } from '@/components/ui/separator';
import { Text as UIText } from '@/components/ui/text';
import { books } from '@/data/mock';
import { useProfile, type ReadingStatus } from '@/data/profile-store';
import type { RootStackParamList } from '@/navigation/types';
import { colors, layout, radius } from '@/theme';

export function BookDetailScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const route = useRoute<NativeStackScreenProps<RootStackParamList, 'Livre'>['route']>();
  const insets = useSafeAreaInsets();
  const { scrollY, scrollHandler, headerSpace } = useHeaderScroll();
  const {
    shelves,
    getBookStatus,
    setBookStatus,
    setBookProgress,
    isBookBookmarked,
    toggleBookBookmark,
  } = useProfile();

  const bookId = route.params?.bookId ?? 'pain-nu';
  const book = books[bookId] ?? books['pain-nu'];

  const readingStatus: ReadingStatus = getBookStatus(book.id) ?? 'a-lire';
  const readingEntry = shelves.reading.find((r) => r.bookId === book.id);
  const bookmarked = isBookBookmarked(book.id);

  return (
    <Screen halo="top">
      <View style={{ flex: 1 }}>
        {/* Barre du haut fixe : boutons séparés vitrés, en-tête vitré au défilement. */}
        <ScreenHeader scrollY={scrollY} style={{ justifyContent: 'space-between' }}>
          <GlassIconButton
            icon={ChevronLeft}
            iconSize={22}
            accessibilityLabel="Retour"
            onPress={() => (navigation.canGoBack() ? navigation.goBack() : navigation.navigate('Tabs'))}
          />
          <View style={styles.topRightActions}>
            <GlassIconButton
              icon={Share2}
              iconSize={20}
              accessibilityLabel="Partager"
              onPress={() =>
                Share.share({
                  message: `Découvre « ${book.title} » de ${book.author} sur Warak !`,
                })
              }
            />
            <GlassIconButton
              icon={Bookmark}
              iconSize={20}
              color={bookmarked ? colors.lavender : colors.ink}
              accessibilityLabel="Enregistrer"
              onPress={() => toggleBookBookmark(book.id)}
            />
          </View>
        </ScreenHeader>

        <Animated.ScrollView
          onScroll={scrollHandler}
          scrollEventThrottle={16}
          scrollIndicatorInsets={{ top: headerSpace }}
          contentContainerStyle={[
            styles.container,
            {
              paddingTop: headerSpace + 10,
              paddingBottom: Math.max(insets.bottom, 24) + 84,
              paddingLeft: layout.screenMargin + insets.left,
              paddingRight: layout.screenMargin + insets.right,
            },
          ]}
          showsVerticalScrollIndicator={false}
        >

          {/* Couverture centrée */}
          <View style={styles.coverWrapper}>
            <BookCover book={book} width={150} height={218} />
          </View>

          {/* Titre et auteur */}
          <View style={styles.titleSection}>
            <Text variant="title" style={styles.bookTitle}>
              {book.title}
            </Text>
            <Text variant="body" color={colors.ink2}>
              {book.author}
            </Text>
          </View>

          {/* Tags de catégories */}
          <View style={styles.tagsRow}>
            <Badge variant="secondary" className="border-0 bg-[rgba(52,211,153,0.2)]">
              <UIText className="text-[#34D399]">Classiques</UIText>
            </Badge>
            <Badge variant="secondary" className="border-0 bg-[rgba(129,140,248,0.2)]">
              <UIText className="text-[#818CF8]">Littérature maghrébine</UIText>
            </Badge>
            <Badge variant="secondary" className="border-0 bg-[rgba(244,114,182,0.2)]">
              <UIText className="text-[#F472B6]">Récit de vie</UIText>
            </Badge>
          </View>

          {/* Bloc de statistiques 3 colonnes */}
          <Card style={styles.statsCard}>
            <View style={styles.statColumn}>
              <View style={styles.ratingNumber}>
                <Star size={14} color={colors.note} fill={colors.note} />
                <Text variant="headline" style={styles.statValue}>
                  4,3
                </Text>
              </View>
              <Text variant="caption" color={colors.ink3}>
                note moyenne
              </Text>
            </View>

            <Separator orientation="vertical" className="h-[30px]" />

            <View style={styles.statColumn}>
              <Text variant="headline" style={styles.statValue}>
                2,1 k
              </Text>
              <Text variant="caption" color={colors.ink3}>
                lecteurs
              </Text>
            </View>

            <Separator orientation="vertical" className="h-[30px]" />

            <View style={styles.statColumn}>
              <Text variant="headline" style={styles.statValue}>
                318
              </Text>
              <Text variant="caption" color={colors.ink3}>
                avis
              </Text>
            </View>
          </Card>

          {/* Contrôle segmenté de statut de lecture */}
          <View style={styles.segmentedWrapper}>
            <SegmentedControl
              options={[
                { value: 'a-lire', label: 'À lire' },
                { value: 'en-cours', label: 'En cours' },
                { value: 'lu', label: 'Lu' },
              ]}
              value={readingStatus}
              onChange={(val) => setBookStatus(book.id, val as ReadingStatus)}
            />
          </View>

          {/* Progression si le livre est « En cours » */}
          {readingStatus === 'en-cours' && readingEntry ? (
            <Card style={{ marginBottom: 18, gap: 10 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                <Text variant="label" weight="semibold">
                  Progression de lecture
                </Text>
                <Text variant="label" weight="semibold" color={colors.lavender}>
                  {Math.round(readingEntry.progress * 100)} %
                </Text>
              </View>
              <ProgressBar value={readingEntry.progress} height={6} />
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 8 }}>
                {[0.25, 0.5, 0.75, 1].map((pct) => (
                  <Pressable
                    key={pct}
                    onPress={() =>
                      pct === 1 ? setBookStatus(book.id, 'lu') : setBookProgress(book.id, pct)
                    }
                    style={{
                      flex: 1,
                      paddingVertical: 6,
                      borderRadius: 10,
                      alignItems: 'center',
                      backgroundColor:
                        Math.abs(readingEntry.progress - pct) < 0.05
                          ? 'rgba(201,184,255,0.22)'
                          : colors.surfaceRaised,
                    }}
                  >
                    <Text variant="caption" weight="semibold" color={pct === 1 ? colors.lavender : colors.ink2}>
                      {pct === 1 ? 'Terminé' : `${Math.round(pct * 100)} %`}
                    </Text>
                  </Pressable>
                ))}
              </View>
            </Card>
          ) : null}

          {/* Preuve sociale : abonnés qui l'ont lu */}
          <View style={styles.socialProofRow}>
            <View style={styles.avatarGroup}>
              <Avatar initials="YE" tone="philo" size={28} style={styles.stackedAvatar1} />
              <Avatar initials="IK" tone="psycho" size={28} style={styles.stackedAvatar2} />
              <Avatar initials="ND" tone="perso" size={28} style={styles.stackedAvatar3} />
            </View>
            <Text variant="caption" color={colors.ink2} style={styles.socialProofText}>
              {"Yassine, Imane et 12 abonnés l'ont lu"}
            </Text>
          </View>

          {/* Résumé */}
          <View style={styles.resumeSection}>
            <Text variant="overline" color={colors.ink3} style={styles.resumeHeader}>
              RÉSUMÉ
            </Text>
            <Text variant="body" color={colors.ink2} style={styles.resumeBody}>
              {"Récit autobiographique d'un enfant du Rif confronté à la faim, à la violence et à la rue dans le Maroc des années 1940. Un texte brut et sans fard, devenu un classique de la littérature marocaine."}
            </Text>
          </View>
        </Animated.ScrollView>

        {/* Barre d'action fixe en bas */}
        <View
          style={[
            styles.bottomBar,
            { paddingBottom: Math.max(insets.bottom, 16) },
          ]}
        >
          <Button
            variant="default"
            size="default"
            onPress={() => navigation.navigate('NouvellePublication', { bookId: book.id })}
            accessibilityLabel="Écrire un avis sur ce livre"
            style={styles.reviewBtn}
          >
            <Icon as={PenLine} className="size-5" />
            <UIText>Écrire un avis</UIText>
          </Button>
          <IconButton
            icon={Bookmark}
            variant="surface"
            iconSize={22}
            color={bookmarked ? colors.lavender : colors.ink}
            accessibilityLabel="Enregistrer le livre"
            onPress={() => toggleBookBookmark(book.id)}
            style={styles.bookmarkBtn}
          />
        </View>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: layout.screenMargin,
  },
  topRightActions: {
    flexDirection: 'row',
    gap: 8,
  },
  coverWrapper: {
    alignItems: 'center',
    marginVertical: 14,
  },
  titleSection: {
    alignItems: 'center',
    gap: 6,
    marginBottom: 14,
  },
  bookTitle: {
    textAlign: 'center',
    fontSize: 28,
    lineHeight: 32,
  },
  tagsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    justifyContent: 'center',
    marginBottom: 20,
  },
  categoryPill: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: radius.pill,
  },
  statsCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingVertical: 14,
    marginBottom: 16,
  },
  statColumn: {
    alignItems: 'center',
    gap: 4,
    flex: 1,
  },
  ratingNumber: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  statValue: {
    fontSize: 20,
    lineHeight: 24,
  },
  statDivider: {
    width: 1,
    height: 30,
    backgroundColor: colors.line,
  },
  segmentedWrapper: {
    marginBottom: 16,
  },
  socialProofRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 20,
    paddingHorizontal: 4,
  },
  avatarGroup: {
    flexDirection: 'row',
    width: 62,
    height: 28,
    position: 'relative',
  },
  stackedAvatar1: {
    position: 'absolute',
    left: 0,
    zIndex: 3,
  },
  stackedAvatar2: {
    position: 'absolute',
    left: 17,
    zIndex: 2,
  },
  stackedAvatar3: {
    position: 'absolute',
    left: 34,
    zIndex: 1,
  },
  socialProofText: {
    flex: 1,
  },
  resumeSection: {
    gap: 8,
    marginBottom: 24,
  },
  resumeHeader: {
    letterSpacing: 1.5,
  },
  resumeBody: {
    lineHeight: 23,
  },
  bottomBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    gap: 12,
    paddingTop: 12,
    paddingHorizontal: layout.screenMargin,
    backgroundColor: colors.bar,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.line,
  },
  reviewBtn: {
    flex: 1,
  },
  bookmarkBtn: {
    width: layout.buttonHeight,
    height: layout.buttonHeight,
    borderRadius: radius.button,
  },
});
