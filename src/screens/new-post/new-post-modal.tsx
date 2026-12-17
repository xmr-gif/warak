import { useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';
import { KeyboardAwareScrollView } from 'react-native-keyboard-controller';
import { useNavigation, useRoute } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Plus, Star, X } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BookCover } from '@/components/book-cover';
import { Card } from '@/components/card';
import { Glass, GlassIconButton } from '@/components/glass';
import { Screen } from '@/components/halo';
import { IconButton } from '@/components/icon-button';
import { Text } from '@/components/text';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Text as UIText } from '@/components/ui/text';
import { books } from '@/data/mock';
import { useProfile } from '@/data/profile-store';
import { useReviews } from '@/data/reviews-store';
import { useAppTheme } from '@/data/theme-store';
import type { RootStackParamList } from '@/navigation/types';
import { colors, sans, layout, radius } from '@/theme';

const ALL_BOOKS = Object.values(books);
const SUGGESTED_THEMES = ['Littérature', 'Philosophie', 'Science-fiction', 'Psychologie', 'Classiques', 'Coup de cœur'];

export function NewPostModal() {
  const navigation = useNavigation();
  const route = useRoute<NativeStackScreenProps<RootStackParamList, 'NouvellePublication'>['route']>();
  const insets = useSafeAreaInsets();
  const { palette } = useAppTheme();
  const { displayName } = useProfile();
  const { addReview } = useReviews();

  const [selectedBookId, setSelectedBookId] = useState(route.params?.bookId ?? 'pain-nu');
  const [bookPickerOpen, setBookPickerOpen] = useState(false);
  const [rating, setRating] = useState(4);
  const [content, setContent] = useState('');
  const [hasSpoilers, setHasSpoilers] = useState(false);
  const [themes, setThemes] = useState(['Récit de vie', 'Maroc']);

  const selectedBook = books[selectedBookId] ?? books['pain-nu'];

  const ratingLabels: Record<number, string> = {
    1: '1/5 · Pas aimé',
    2: '2/5 · Moyen',
    3: '3/5 · Bon',
    4: '4/5 · Très bien',
    5: '5/5 · Coup de cœur',
  };

  const handleAddTheme = () => {
    const next = SUGGESTED_THEMES.find((t) => !themes.includes(t));
    if (next) setThemes((prev) => [...prev, next]);
  };

  const handlePublish = () => {
    if (!content.trim()) return;
    addReview({
      bookId: selectedBook.id,
      rating,
      excerpt: content,
      themes,
      hasSpoilers,
      authorName: displayName,
    });
    navigation.goBack();
  };

  return (
    <Screen halo="top">
      <View style={{ flex: 1 }}>
        <KeyboardAwareScrollView
          bottomOffset={24}
          contentContainerStyle={[
            styles.container,
            { paddingTop: Math.max(insets.top, 14), paddingBottom: Math.max(insets.bottom, 24) },
          ]}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* Barre du haut modale */}
          <View style={styles.headerRow}>
            <IconButton
              icon={X}
              variant="plain"
              iconSize={24}
              accessibilityLabel="Fermer"
              onPress={() => navigation.goBack()}
            />
            <Text variant="headline" style={styles.modalTitle}>
              Nouvel avis
            </Text>
            <Pressable
              onPress={() => navigation.goBack()}
              accessibilityRole="button"
              accessibilityLabel="Enregistrer le brouillon"
              style={styles.draftBtn}
            >
              <Text variant="bodySm" weight="medium" color={colors.ink2}>
                Brouillon
              </Text>
            </Pressable>
          </View>

          {/* Fiche livre sélectionné */}
          <Card style={styles.bookCard}>
            <BookCover book={selectedBook} width={48} height={68} showText={false} />
            <View style={styles.bookInfo}>
              <Text variant="overline" color={colors.ink3}>
                LIVRE
              </Text>
              <Text variant="bodyStrong" numberOfLines={1}>
                {selectedBook.title}
              </Text>
              <Text variant="caption" color={colors.ink2}>
                {selectedBook.author}
              </Text>
            </View>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Changer de livre"
              onPress={() => setBookPickerOpen(true)}
              hitSlop={8}
            >
              <Text variant="bodySm" weight="medium" color={colors.lavender}>
                Changer
              </Text>
            </Pressable>
          </Card>

          {/* Section Ta note */}
          <View style={styles.ratingSection}>
            <Text variant="label" weight="medium" color={colors.ink}>
              Ta note
            </Text>
            <View style={styles.starsRow}>
              {[1, 2, 3, 4, 5].map((star) => (
                <Pressable
                  key={star}
                  onPress={() => setRating(star)}
                  accessibilityRole="button"
                  accessibilityLabel={`Note ${star} sur 5`}
                  hitSlop={6}
                >
                  <Star
                    size={28}
                    color={star <= rating ? colors.note : colors.ink3}
                    fill={star <= rating ? colors.note : 'none'}
                  />
                </Pressable>
              ))}
              <Text variant="bodySm" weight="semibold" color={colors.note} style={styles.ratingLabel}>
                {ratingLabels[rating] ?? ''}
              </Text>
            </View>
          </View>

          {/* Champ de saisie Ton avis */}
          <View style={styles.inputSection}>
            <Text variant="label" weight="medium" color={colors.ink}>
              Ton avis
            </Text>
            <View
              style={[
                styles.textAreaWrap,
                { backgroundColor: palette.surface, borderColor: palette.line },
              ]}
            >
              <TextInput
                multiline
                value={content}
                onChangeText={setContent}
                placeholder="Qu'est-ce qui t'a marqué ? Partage ton ressenti, sans spoiler si possible..."
                placeholderTextColor={palette.ink3}
                style={[styles.textArea, { color: palette.ink }]}
                maxLength={1000}
                keyboardAppearance={palette.isDark ? 'dark' : 'light'}
              />
              <Text variant="caption" color={colors.ink3} style={styles.charCount}>
                {`${content.length} / 1 000`}
              </Text>
            </View>
          </View>

          {/* Tags thèmes */}
          <View style={styles.themesSection}>
            <Label>Thèmes</Label>
            <View style={styles.themesRow}>
              {themes.map((th) => (
                <Pressable
                  key={th}
                  onPress={() => setThemes((prev) => prev.filter((x) => x !== th))}
                  accessibilityLabel={`Retirer le thème ${th}`}
                >
                  <Badge variant="secondary" className="px-3.5 py-1.5">
                    <UIText>{th} ×</UIText>
                  </Badge>
                </Pressable>
              ))}
              {SUGGESTED_THEMES.some((t) => !themes.includes(t)) ? (
                <Button
                  variant="surface"
                  size="pill"
                  className="h-8 border-dashed px-3"
                  onPress={handleAddTheme}
                  accessibilityLabel="Ajouter un thème"
                >
                  <Plus size={14} color={palette.ink} />
                  <UIText className="text-xs font-medium">Ajouter</UIText>
                </Button>
              ) : null}
            </View>
          </View>

          {/* Interrupteur Spoilers */}
          <View style={styles.spoilersRow}>
            <Label onPress={() => setHasSpoilers((prev) => !prev)}>
              Contient des spoilers
            </Label>
            <Switch
              checked={hasSpoilers}
              onCheckedChange={setHasSpoilers}
              accessibilityLabel="Contient des spoilers"
            />
          </View>

          {/* Bouton de publication */}
          <View style={styles.publishWrap}>
            <Button
              variant="default"
              size="default"
              disabled={!content.trim()}
              onPress={handlePublish}
              accessibilityLabel="Publier l'avis"
            >
              <UIText>Publier mon avis</UIText>
            </Button>
            <Text variant="caption" color={colors.ink3} style={styles.publishCaption}>
              Visible par tous les lecteurs de Warak
            </Text>
          </View>
        </KeyboardAwareScrollView>
      </View>

      <Modal visible={bookPickerOpen} transparent animationType="fade" onRequestClose={() => setBookPickerOpen(false)}>
        <Pressable
          style={{ flex: 1, justifyContent: 'flex-end', padding: layout.screenMargin, paddingBottom: Math.max(insets.bottom, 20), backgroundColor: 'rgba(8,7,13,0.72)' }}
          onPress={() => setBookPickerOpen(false)}
        >
          <Pressable onPress={() => {}}>
            <Glass radius={26} strong style={{ padding: 20, maxHeight: 460, gap: 14 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                <Text variant="headlineSm">Choisir un livre</Text>
                <GlassIconButton icon={X} size={36} iconSize={18} accessibilityLabel="Fermer" onPress={() => setBookPickerOpen(false)} />
              </View>
              <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
                {ALL_BOOKS.map((b) => {
                  const active = b.id === selectedBook.id;
                  return (
                    <Pressable
                      key={b.id}
                      onPress={() => {
                        setSelectedBookId(b.id);
                        setBookPickerOpen(false);
                      }}
                      style={{
                        flexDirection: 'row',
                        alignItems: 'center',
                        gap: 12,
                        padding: 10,
                        borderRadius: 16,
                        borderWidth: 1,
                        borderColor: active ? palette.lavender : palette.line,
                        backgroundColor: active ? palette.tabActivePill : palette.surface,
                      }}
                    >
                      <BookCover book={b} width={34} height={48} showText={false} />
                      <View style={{ flex: 1 }}>
                        <Text variant="bodyStrong" numberOfLines={1}>
                          {b.title}
                        </Text>
                        <Text variant="caption" color={colors.ink2} numberOfLines={1}>
                          {b.author}
                        </Text>
                      </View>
                    </Pressable>
                  );
                })}
              </ScrollView>
            </Glass>
          </Pressable>
        </Pressable>
      </Modal>
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: layout.screenMargin,
    gap: 18,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  modalTitle: {
    fontSize: 18,
    lineHeight: 22,
  },
  draftBtn: {
    padding: 6,
  },
  bookCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  bookInfo: {
    flex: 1,
    gap: 2,
  },
  ratingSection: {
    gap: 10,
  },
  starsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  ratingLabel: {
    marginLeft: 6,
  },
  inputSection: {
    gap: 8,
  },
  textAreaWrap: {
    backgroundColor: colors.surface,
    borderColor: colors.line,
    borderWidth: 1,
    borderRadius: radius.card,
    padding: 14,
    height: 140,
    justifyContent: 'space-between',
  },
  textArea: {
    ...sans.regular,
    fontSize: 15,
    color: colors.ink,
    lineHeight: 22,
    flex: 1,
    textAlignVertical: 'top',
  },
  charCount: {
    alignSelf: 'flex-end',
    marginTop: 4,
  },
  themesSection: {
    gap: 8,
  },
  themesRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    alignItems: 'center',
  },
  themeChip: {
    backgroundColor: colors.surfaceRaised,
    borderRadius: radius.pill,
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderColor: colors.line,
    borderWidth: 1,
  },
  addThemeBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: colors.surface,
    borderRadius: radius.pill,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderColor: colors.line,
    borderWidth: 1,
    borderStyle: 'dashed',
  },
  spoilersRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 4,
  },
  publishWrap: {
    gap: 8,
    marginTop: 10,
  },
  publishCaption: {
    textAlign: 'center',
  },
});
