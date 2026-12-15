import { useState } from 'react';
import { KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import * as ImagePicker from 'expo-image-picker';
import { Camera, ChevronLeft, ChevronRight, Flame, Image as ImageIcon, Moon, Sun, Trash2, X } from 'lucide-react-native';
import Animated from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Avatar } from '@/components/avatar';
import { BookCover } from '@/components/book-cover';
import { Button } from '@/components/button';
import { Card } from '@/components/card';
import { InterestChip } from '@/components/chip';
import { Glass, GlassIconButton, GlassTabs } from '@/components/glass';
import { Screen } from '@/components/halo';
import { ProgressBar } from '@/components/progress-bar';
import { ScreenHeader, useHeaderScroll } from '@/components/screen-header';
import { Text } from '@/components/text';
import { TextField } from '@/components/text-field';
import { books, people, profile } from '@/data/mock';
import { useProfile } from '@/data/profile-store';
import { useAppTheme } from '@/data/theme-store';
import { colors, gradients, layout, radius } from '@/theme';

const PRESET_AVATARS = [
  'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=240&q=80',
  'https://images.unsplash.com/photo-1512820790803-83ca734da794?w=240&q=80',
  'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=240&q=80',
  'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=240&q=80',
];

type Shelf = 'reading' | 'toRead' | 'read';

const COVER = 98;
const COVER_HEIGHT = Math.round(COVER / 0.7);
const COVER_GAP = 14;

/** Page 15 — Profil. */
export function ProfileScreen() {
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();
  const { scrollY, scrollHandler, headerSpace } = useHeaderScroll();
  const [shelf, setShelf] = useState<Shelf>('reading');
  const [expandedShelf, setExpandedShelf] = useState(false);

  const me = people[profile.personId];
  const { mode, palette, toggleMode } = useAppTheme();
  const { displayName, handle, bio, initials, avatarUri, updateProfile } = useProfile();
  const [editOpen, setEditOpen] = useState(false);
  const [photoOpen, setPhotoOpen] = useState(false);
  const [draftName, setDraftName] = useState(displayName);
  const [draftHandle, setDraftHandle] = useState(handle);
  const [draftBio, setDraftBio] = useState(bio);

  const openEdit = () => {
    setDraftName(displayName);
    setDraftHandle(handle);
    setDraftBio(bio);
    setEditOpen(true);
  };

  const saveEdit = () => {
    updateProfile({ displayName: draftName, handle: draftHandle, bio: draftBio });
    setEditOpen(false);
  };

  const pickPhotoFromLibrary = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.85,
    });
    if (!result.canceled && result.assets[0]?.uri) {
      updateProfile({ avatarUri: result.assets[0].uri });
      setPhotoOpen(false);
    }
  };
  const { stats, goal, shelves } = profile;
  const left = goal.target - goal.done;
  const openBook = (bookId: string) => navigation.navigate('Livre', { bookId });

  const shelfBooks =
    shelf === 'reading'
      ? shelves.reading
      : (shelf === 'toRead' ? shelves.toRead : shelves.read).map((bookId) => ({ bookId, progress: undefined }));
  const hiddenRead = shelf === 'read' ? stats.read - shelves.read.length : 0;

  return (
    <Screen halo={['topStrong', 'rightPink']}>
      <ScreenHeader scrollY={scrollY} style={{ justifyContent: 'space-between' }}>
        <GlassIconButton
          icon={ChevronLeft}
          iconSize={22}
          accessibilityLabel="Retour"
          onPress={() => (navigation.canGoBack() ? navigation.goBack() : navigation.navigate('Tabs'))}
        />
        <GlassIconButton
          icon={mode === 'dark' ? Sun : Moon}
          color={palette.lavender}
          accessibilityLabel={mode === 'dark' ? 'Passer en mode clair' : 'Passer en mode sombre'}
          onPress={toggleMode}
        />
      </ScreenHeader>

      <Animated.ScrollView
        onScroll={scrollHandler}
        scrollEventThrottle={16}
        scrollIndicatorInsets={{ top: headerSpace }}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingTop: headerSpace + 10,
          paddingBottom: Math.max(insets.bottom, 24) + 24,
          paddingLeft: insets.left,
          paddingRight: insets.right,
        }}
      >
        <View style={{ paddingHorizontal: layout.screenMargin }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 16 }}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Changer la photo de profil"
              onPress={() => setPhotoOpen(true)}
              style={({ pressed }) => ({ position: 'relative', opacity: pressed ? 0.8 : 1 })}
            >
              <Avatar variant="ring" initials={initials} imageUri={avatarUri} size={84} />
              <View
                style={{
                  position: 'absolute',
                  right: 0,
                  bottom: 0,
                  width: 28,
                  height: 28,
                  borderRadius: 14,
                  backgroundColor: palette.lavender,
                  borderWidth: 2,
                  borderColor: palette.bg,
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Camera size={14} color={palette.onAccent} strokeWidth={2.3} />
              </View>
            </Pressable>
            <View style={{ flex: 1 }}>
              <Text variant="headlineSm" accessibilityRole="header" numberOfLines={1}>
                {displayName}
              </Text>
              <Text variant="label" weight="regular" color={colors.ink3} style={{ marginTop: 4 }}>
                {handle}
              </Text>
              <Button
                size="md"
                variant="secondary"
                title="Modifier le profil"
                onPress={openEdit}
                style={{ alignSelf: 'flex-start', marginTop: 9 }}
              />
            </View>
          </View>

          <Text variant="bodySm" style={{ marginTop: 8 }}>
            {bio}
          </Text>

          <View style={{ flexDirection: 'row', gap: 10, marginTop: 18 }}>
            <Stat value={stats.read} label="livres lus" />
            <Stat value={stats.reviews} label="avis" />
            <Stat value={stats.followers} label="abonnés" />
          </View>

          <Text variant="overline" color={colors.ink3} style={{ marginTop: 14 }}>
            Mes intérêts
          </Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 12 }}>
            {profile.interests.map((i) => (
              <InterestChip key={i.label} label={i.label} category={i.category} />
            ))}
          </View>

          <Card variant="feature" style={{ marginTop: 14, paddingTop: 10, paddingBottom: 12 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <Text variant="bodySm" weight="semibold" style={{ flex: 1 }} numberOfLines={1}>
                Objectif de lecture {goal.year}
              </Text>
              <Flame size={14} color={colors.note} strokeWidth={2.2} />
              <Text variant="label" weight="semibold" color={colors.note}>
                {`${goal.streakDays} jours d'affilée`}
              </Text>
            </View>
            <ProgressBar
              value={goal.done / goal.target}
              height={6}
              fill={gradients.goal}
              style={{ marginTop: 12 }}
              accessibilityLabel={`${goal.done} livres lus sur ${goal.target}`}
            />
            <Text variant="caption" color={colors.ink2} style={{ marginTop: 6 }}>
              {goal.done} livres sur {goal.target} · {left > 0 ? `plus que ${left} pour y arriver` : 'objectif atteint !'}
            </Text>
          </Card>

          <View style={{ marginHorizontal: -layout.screenMargin, marginTop: 18 }}>
            <GlassTabs<Shelf>
              tabs={[
                { value: 'reading', label: `En cours · ${shelves.reading.length}` },
                { value: 'toRead', label: `À lire · ${shelves.toRead.length}` },
                { value: 'read', label: `Lus · ${stats.read}` },
              ]}
              value={shelf}
              onChange={(next) => {
                setShelf(next);
                setExpandedShelf(false);
              }}
            />
          </View>

          {!expandedShelf ? (
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              style={{ marginHorizontal: -layout.screenMargin, marginTop: 14 }}
              contentContainerStyle={{ paddingHorizontal: layout.screenMargin, gap: COVER_GAP }}
            >
              {shelfBooks.slice(0, 3).map(({ bookId, progress }) => (
                <Pressable
                  key={bookId}
                  accessibilityRole="button"
                  accessibilityLabel={`${books[bookId].title}${progress != null ? `, lu à ${Math.round(progress * 100)} %` : ''}`}
                  onPress={() => openBook(bookId)}
                  style={({ pressed }) => ({ width: COVER, opacity: pressed ? 0.8 : 1 })}
                >
                  <BookCover book={books[bookId]} width={COVER} />
                  {progress != null ? (
                    <>
                      <ProgressBar value={progress} height={4} style={{ marginTop: 8 }} />
                      <Text variant="label" weight="regular" color={colors.ink2} style={{ marginTop: 2 }}>
                        {Math.round(progress * 100)}
                        {'\u00A0'}%
                      </Text>
                    </>
                  ) : null}
                </Pressable>
              ))}

              {shelfBooks.length > 3 ? (
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`Voir les ${shelfBooks.length - 3} autres livres`}
                  onPress={() => setExpandedShelf(true)}
                  style={({ pressed }) => ({ width: COVER, opacity: pressed ? 0.75 : 1 })}
                >
                  <Glass
                    radius={radius.cover}
                    style={{
                      width: COVER,
                      height: COVER_HEIGHT,
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: 8,
                      paddingHorizontal: 10,
                    }}
                  >
                    <View
                      style={{
                        width: 38,
                        height: 38,
                        borderRadius: 19,
                        backgroundColor: palette.tabActivePill,
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      <ChevronRight size={20} color={palette.lavender} strokeWidth={2.2} />
                    </View>
                    <Text variant="label" weight="semibold" color={colors.lavender} align="center">
                      Voir plus
                    </Text>
                    <Text variant="caption" color={colors.ink3} align="center">
                      +{shelfBooks.length - 3} livres
                    </Text>
                  </Glass>
                </Pressable>
              ) : null}
            </ScrollView>
          ) : (
            <>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', columnGap: COVER_GAP, rowGap: 18, marginTop: 14 }}>
                {shelfBooks.map(({ bookId, progress }) => (
                  <Pressable
                    key={bookId}
                    accessibilityRole="button"
                    accessibilityLabel={`${books[bookId].title}${progress != null ? `, lu à ${Math.round(progress * 100)} %` : ''}`}
                    onPress={() => openBook(bookId)}
                    style={({ pressed }) => ({ width: COVER, opacity: pressed ? 0.8 : 1 })}
                  >
                    <BookCover book={books[bookId]} width={COVER} />
                    {progress != null ? (
                      <>
                        <ProgressBar value={progress} height={4} style={{ marginTop: 8 }} />
                        <Text variant="label" weight="regular" color={colors.ink2} style={{ marginTop: 2 }}>
                          {Math.round(progress * 100)}
                          {'\u00A0'}%
                        </Text>
                      </>
                    ) : null}
                  </Pressable>
                ))}
              </View>
              <Pressable
                onPress={() => setExpandedShelf(false)}
                accessibilityRole="button"
                style={({ pressed }) => ({ alignSelf: 'flex-start', marginTop: 14, opacity: pressed ? 0.65 : 1 })}
              >
                <Text variant="label" weight="semibold" color={colors.lavender}>
                  Réduire
                </Text>
              </Pressable>
            </>
          )}
          {expandedShelf && hiddenRead > 0 ? (
            <Text variant="caption" color={colors.ink3} style={{ marginTop: 8 }}>
              Et {hiddenRead} autres livres lus
            </Text>
          ) : null}
        </View>
      </Animated.ScrollView>

      <Modal visible={editOpen} transparent animationType="fade" onRequestClose={() => setEditOpen(false)}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={{ flex: 1, justifyContent: 'center', paddingHorizontal: layout.screenMargin, backgroundColor: 'rgba(8,7,13,0.72)' }}
        >
          <Pressable style={{ position: 'absolute', inset: 0 }} onPress={() => setEditOpen(false)} />
          <Glass radius={26} strong style={{ padding: 20, gap: 14 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
              <Text variant="headlineSm">Modifier le profil</Text>
              <GlassIconButton icon={X} size={36} iconSize={18} accessibilityLabel="Fermer" onPress={() => setEditOpen(false)} />
            </View>
            <TextField placeholder="Nom affiché" value={draftName} onChangeText={setDraftName} />
            <TextField placeholder="@pseudo" value={draftHandle} onChangeText={setDraftHandle} autoCapitalize="none" />
            <TextField placeholder="Bio" value={draftBio} onChangeText={setDraftBio} />
            <Button title="Enregistrer" onPress={saveEdit} disabled={!draftName.trim()} />
          </Glass>
        </KeyboardAvoidingView>
      </Modal>
      <Modal visible={photoOpen} transparent animationType="fade" onRequestClose={() => setPhotoOpen(false)}>
        <Pressable
          style={{ flex: 1, justifyContent: 'flex-end', padding: layout.screenMargin, paddingBottom: Math.max(insets.bottom, 20), backgroundColor: 'rgba(8,7,13,0.68)' }}
          onPress={() => setPhotoOpen(false)}
        >
          <Pressable onPress={() => {}}>
            <Glass radius={26} strong style={{ padding: 20, gap: 16 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                <Text variant="headlineSm">Photo de profil</Text>
                <GlassIconButton icon={X} size={36} iconSize={18} accessibilityLabel="Fermer" onPress={() => setPhotoOpen(false)} />
              </View>

              <Button
                title="Choisir dans la galerie"
                icon={ImageIcon}
                onPress={pickPhotoFromLibrary}
              />

              <View style={{ gap: 8 }}>
                <Text variant="overline" color={colors.ink3}>
                  Ou choisir un avatar
                </Text>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 10 }}>
                  {PRESET_AVATARS.map((uri) => (
                    <Pressable
                      key={uri}
                      onPress={() => {
                        updateProfile({ avatarUri: uri });
                        setPhotoOpen(false);
                      }}
                      style={({ pressed }) => ({ opacity: pressed ? 0.7 : 1 })}
                    >
                      <Avatar
                        variant={avatarUri === uri ? 'ring' : 'gradient'}
                        imageUri={uri}
                        size={62}
                      />
                    </Pressable>
                  ))}
                </View>
              </View>

              {avatarUri ? (
                <Button
                  title="Supprimer la photo"
                  variant="secondary"
                  icon={Trash2}
                  onPress={() => {
                    updateProfile({ avatarUri: null });
                    setPhotoOpen(false);
                  }}
                />
              ) : null}
            </Glass>
          </Pressable>
        </Pressable>
      </Modal>
    </Screen>
  );
}

function Stat({ value, label }: { value: number; label: string }) {
  return (
    <View
      accessibilityLabel={`${value} ${label}`}
      style={{
        flex: 1,
        paddingVertical: 8,
        alignItems: 'center',
        borderRadius: radius.tile,
        borderCurve: 'continuous',
        borderWidth: 1,
        borderColor: colors.line,
        backgroundColor: colors.surface,
      }}
    >
      <Text variant="stat" style={{ fontVariant: ['tabular-nums'] }}>
        {value}
      </Text>
      <Text variant="caption" color={colors.ink2} style={{ marginTop: 3 }}>
        {label}
      </Text>
    </View>
  );
}
