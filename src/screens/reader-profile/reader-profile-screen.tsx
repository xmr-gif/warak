import { Pressable, Share, View } from 'react-native';
import Animated from 'react-native-reanimated';
import { ChevronLeft, Quote, Share2, Star } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Avatar } from '@/components/avatar';
import { BookCover } from '@/components/book-cover';
import { Button } from '@/components/button';
import { Card } from '@/components/card';
import { GlassIconButton } from '@/components/glass';
import { Screen } from '@/components/halo';
import { ScreenHeader, useHeaderScroll } from '@/components/screen-header';
import { Text } from '@/components/text';
import { books, people } from '@/data/mock';
import { usePassages } from '@/data/passages-store';
import { useProfile } from '@/data/profile-store';
import { useReviews } from '@/data/reviews-store';
import { useAppTheme } from '@/data/theme-store';
import type { RootScreenProps } from '@/navigation/types';
import { colors, fonts, layout } from '@/theme';

const READER_BIOS: Record<string, string> = {
  yassine: 'Passionné de science-fiction et de thrillers psychologiques. Co-animateur des Nuits de la SF.',
  imane: 'Lectrice assidue de littérature maghrébine et de récits de vie.',
  nora: 'Philosophie, essais et cafés du dimanche matin.',
  karim: 'Toujours entre deux classiques d’Asimov ou de Frank Herbert.',
  omar: 'Amoureux des grands classiques et de la lecture à voix haute.',
  lina: 'Psychologie cognitive, essais modernes et carnets de citations.',
};

export function ReaderProfileScreen({ route, navigation }: RootScreenProps<'Lecteur'>) {
  const insets = useSafeAreaInsets();
  const { palette } = useAppTheme();
  const { scrollY, scrollHandler, headerSpace } = useHeaderScroll();
  const { isFollowing, toggleFollow } = useProfile();
  const { reviews } = useReviews();
  const { groups } = usePassages();

  const person = people[route.params.personId] ?? people.yassine;
  const following = isFollowing(person.id);
  const readerReviews = reviews.filter((r) => r.authorId === person.id);
  const readerPassages = groups
    .filter((g) => g.sourceKind === 'person' && g.sourceId === person.id)
    .flatMap((g) => g.passages);

  return (
    <Screen halo="top">
      <ScreenHeader scrollY={scrollY} style={{ justifyContent: 'space-between' }}>
        <GlassIconButton
          icon={ChevronLeft}
          iconSize={22}
          accessibilityLabel="Retour"
          onPress={() => navigation.goBack()}
        />
        <GlassIconButton
          icon={Share2}
          iconSize={19}
          accessibilityLabel="Partager le profil"
          onPress={() => Share.share({ message: `Découvre les lectures de ${person.name} sur Warak !` })}
        />
      </ScreenHeader>

      <Animated.ScrollView
        onScroll={scrollHandler}
        scrollEventThrottle={16}
        scrollIndicatorInsets={{ top: headerSpace }}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingTop: headerSpace + 12,
          paddingBottom: Math.max(insets.bottom, 24) + 24,
          paddingLeft: layout.screenMargin + insets.left,
          paddingRight: layout.screenMargin + insets.right,
          gap: 18,
        }}
      >
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 16 }}>
          <Avatar initials={person.initials} tone={person.tone} size={78} />
          <View style={{ flex: 1, gap: 6 }}>
            <Text variant="headlineSm" accessibilityRole="header">
              {person.name}
            </Text>
            <Text variant="caption" color={colors.ink3}>
              @{person.id}.warak
            </Text>
            <Button
              size="md"
              variant={following ? 'secondary' : 'primary'}
              title={following ? 'Abonné' : 'Suivre'}
              onPress={() => toggleFollow(person.id)}
              style={{ alignSelf: 'flex-start', marginTop: 2 }}
            />
          </View>
        </View>

        <Text variant="bodySm" color={colors.ink2}>
          {READER_BIOS[person.id] ?? 'Lecteur passionné sur Warak.'}
        </Text>

        {readerPassages.length > 0 ? (
          <View style={{ gap: 10 }}>
            <Text variant="overline" color={colors.ink3}>
              Passages partagés
            </Text>
            {readerPassages.map((p) => {
              const b = books[p.bookId] ?? books.fondation;
              return (
                <Card key={p.id} onPress={() => navigation.navigate('Livre', { bookId: b.id })} style={{ gap: 8 }}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                    <Quote size={14} color={palette.lavender} />
                    <Text variant="caption" weight="semibold" color={colors.lavender}>
                      {b.title}
                    </Text>
                  </View>
                  <Text variant="body" style={{ fontFamily: fonts.serif, fontSize: 17, lineHeight: 24 }}>
                    « {p.quote} »
                  </Text>
                </Card>
              );
            })}
          </View>
        ) : null}

        <View style={{ gap: 10 }}>
          <Text variant="overline" color={colors.ink3}>
            Avis récents ({readerReviews.length})
          </Text>
          {readerReviews.length > 0 ? (
            readerReviews.map((r) => {
              const b = books[r.bookId] ?? books['pain-nu'];
              return (
                <Card
                  key={r.id}
                  onPress={() => navigation.navigate('Avis', { bookId: b.id, reviewId: r.id })}
                  style={{ gap: 10 }}
                >
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                    <BookCover book={b} width={38} height={54} showText={false} />
                    <View style={{ flex: 1 }}>
                      <Text variant="bodyStrong" numberOfLines={1}>
                        {b.title}
                      </Text>
                      <Text variant="caption" color={colors.ink2}>
                        {b.author}
                      </Text>
                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 2 }}>
                        <Star size={12} color={colors.note} fill={colors.note} />
                        <Text variant="caption" weight="semibold" color={colors.note}>
                          {r.ratingLabel}
                        </Text>
                      </View>
                    </View>
                  </View>
                  <Text variant="bodySm" color={colors.ink} numberOfLines={3}>
                    {r.excerpt}
                  </Text>
                </Card>
              );
            })
          ) : (
            <Pressable onPress={() => navigation.navigate('Explorer')}>
              <Text variant="bodySm" color={colors.ink3}>
                Aucun avis publié récemment.
              </Text>
            </Pressable>
          )}
        </View>
      </Animated.ScrollView>
    </Screen>
  );
}
