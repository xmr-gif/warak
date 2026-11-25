import { useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  TextInput,
  View,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Plus, Star, X } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BookCover } from '@/components/book-cover';
import { Button } from '@/components/button';
import { Card } from '@/components/card';
import { Screen } from '@/components/halo';
import { IconButton } from '@/components/icon-button';
import { SegmentedControl } from '@/components/segmented-control';
import { Text } from '@/components/text';
import { books } from '@/data/mock';
import { colors, fonts, layout, radius } from '@/theme';

export function NewPostModal() {
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();

  const [postType, setPostType] = useState<'avis' | 'article'>('avis');
  const [rating, setRating] = useState(4);
  const [content, setContent] = useState('');
  const [hasSpoilers, setHasSpoilers] = useState(false);
  const [themes, setThemes] = useState(['Récit de vie', 'Maroc']);

  const selectedBook = books['pain-nu'];

  const ratingLabels: Record<number, string> = {
    1: '1/5 · Pas aimé',
    2: '2/5 · Moyen',
    3: '3/5 · Bon',
    4: '4/5 · Très bien',
    5: '5/5 · Coup de cœur',
  };

  const handlePublish = () => {
    navigation.goBack();
  };

  return (
    <Screen halo="top">
      <View style={{ flex: 1 }}>
        <ScrollView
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
              Nouvelle publication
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

          {/* Onglets Avis / Article */}
          <View style={styles.segmentedWrap}>
            <SegmentedControl
              options={[
                { value: 'avis', label: 'Avis' },
                { value: 'article', label: 'Article' },
              ]}
              value={postType}
              onChange={(val) => setPostType(val as any)}
            />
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
            <Pressable accessibilityRole="button" accessibilityLabel="Changer de livre">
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
            <View style={styles.textAreaWrap}>
              <TextInput
                multiline
                value={content}
                onChangeText={setContent}
                placeholder="Qu'est-ce qui t'a marqué ? Partage ton ressenti, sans spoiler si possible..."
                placeholderTextColor={colors.ink3}
                style={styles.textArea}
                maxLength={1000}
                keyboardAppearance="dark"
              />
              <Text variant="caption" color={colors.ink3} style={styles.charCount}>
                {`${content.length} / 1 000`}
              </Text>
            </View>
          </View>

          {/* Tags thèmes */}
          <View style={styles.themesSection}>
            <Text variant="label" weight="medium" color={colors.ink}>
              Thèmes
            </Text>
            <View style={styles.themesRow}>
              {themes.map((th) => (
                <View key={th} style={styles.themeChip}>
                  <Text variant="caption" weight="medium" color={colors.ink}>
                    {th}
                  </Text>
                </View>
              ))}
              <Pressable
                style={styles.addThemeBtn}
                onPress={() => setThemes((prev) => [...prev, 'Littérature'])}
                accessibilityRole="button"
                accessibilityLabel="Ajouter un thème"
              >
                <Plus size={14} color={colors.ink} />
                <Text variant="caption" weight="medium" color={colors.ink}>
                  Ajouter
                </Text>
              </Pressable>
            </View>
          </View>

          {/* Interrupteur Spoilers */}
          <View style={styles.spoilersRow}>
            <Text variant="bodySm" weight="medium" color={colors.ink}>
              Contient des spoilers
            </Text>
            <Switch
              value={hasSpoilers}
              onValueChange={setHasSpoilers}
              trackColor={{ false: colors.surfaceRaised, true: colors.lavender }}
              thumbColor={hasSpoilers ? colors.onAccent : colors.ink3}
            />
          </View>

          {/* Bouton de publication */}
          <View style={styles.publishWrap}>
            <Button
              title="Publier mon avis"
              onPress={handlePublish}
              accessibilityLabel="Publier l'avis"
            />
            <Text variant="caption" color={colors.ink3} style={styles.publishCaption}>
              Visible par tous les lecteurs de Warak
            </Text>
          </View>
        </ScrollView>
      </View>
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
  segmentedWrap: {
    marginBottom: 4,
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
    fontFamily: fonts.regular,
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
