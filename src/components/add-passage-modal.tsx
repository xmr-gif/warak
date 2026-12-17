import { useState } from 'react';
import { Modal, Platform, Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { KeyboardAvoidingView } from 'react-native-keyboard-controller';
import { X } from 'lucide-react-native';

import { BookCover } from '@/components/book-cover';
import { Button } from '@/components/button';
import { Glass, GlassIconButton } from '@/components/glass';
import { Text } from '@/components/text';
import { TextField } from '@/components/text-field';
import { Switch } from '@/components/ui/switch';
import { books } from '@/data/mock';
import { usePassages } from '@/data/passages-store';
import { useAppTheme } from '@/data/theme-store';
import { colors, fonts, layout, radius } from '@/theme';

type Props = {
  visible: boolean;
  onClose: () => void;
  onCreated: (groupIndex: number) => void;
};

const ALL_BOOKS = Object.values(books);

/** Modale vitrée pour partager un nouveau « Passage » (citation ou extrait d'un livre). */
export function AddPassageModal({ visible, onClose, onCreated }: Props) {
  const { addPassage } = usePassages();
  const { palette } = useAppTheme();

  const [bookId, setBookId] = useState(ALL_BOOKS[0].id);
  const [quote, setQuote] = useState('');
  const [pageLabel, setPageLabel] = useState('');
  const [note, setNote] = useState('');
  const [spoiler, setSpoiler] = useState(false);

  const handlePublish = () => {
    if (!quote.trim()) return;
    const { groupIndex } = addPassage({ bookId, quote, pageLabel, note, spoiler });
    setQuote('');
    setPageLabel('');
    setNote('');
    setSpoiler(false);
    onClose();
    onCreated(groupIndex);
  };

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.backdrop}
      >
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} />
        <Glass radius={26} strong style={styles.card}>
          <View style={styles.headerRow}>
            <Text variant="headlineSm">Partager un passage</Text>
            <GlassIconButton icon={X} size={36} iconSize={18} accessibilityLabel="Fermer" onPress={onClose} />
          </View>

          <View style={{ gap: 8 }}>
            <Text variant="overline" color={colors.ink3}>
              Livre
            </Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 10 }}>
              {ALL_BOOKS.map((b) => {
                const selected = b.id === bookId;
                return (
                  <Pressable
                    key={b.id}
                    onPress={() => setBookId(b.id)}
                    style={[
                      styles.bookChoice,
                      {
                        borderColor: selected ? palette.lavender : palette.line,
                        backgroundColor: selected ? 'rgba(201,184,255,0.14)' : palette.surface,
                      },
                    ]}
                  >
                    <BookCover book={b} width={30} height={42} showText={false} />
                    <Text variant="caption" weight={selected ? 'semibold' : 'regular'} numberOfLines={1} style={{ maxWidth: 96 }}>
                      {b.title}
                    </Text>
                  </Pressable>
                );
              })}
            </ScrollView>
          </View>

          <View
            style={[
              styles.quoteInputWrap,
              { backgroundColor: palette.surface, borderColor: palette.line },
            ]}
          >
            <TextInput
              value={quote}
              onChangeText={setQuote}
              placeholder="« Écris la citation ou l’extrait marquant… »"
              placeholderTextColor={palette.ink3}
              multiline
              textAlignVertical="top"
              keyboardAppearance={palette.isDark ? 'dark' : 'light'}
              style={[styles.quoteInput, { color: palette.ink }]}
            />
          </View>

          <View style={{ gap: 10 }}>
            <TextField
              placeholder="Chapitre ou page (ex. Chapitre 4 · p. 62)"
              value={pageLabel}
              onChangeText={setPageLabel}
              height={46}
            />
            <TextField
              placeholder="Ta courte note (optionnel)"
              value={note}
              onChangeText={setNote}
              height={46}
            />
          </View>

          <View style={styles.spoilerRow}>
            <Text variant="bodySm" weight="medium">
              Contient un spoiler
            </Text>
            <Switch checked={spoiler} onCheckedChange={setSpoiler} />
          </View>

          <Button title="Publier le passage" disabled={!quote.trim()} onPress={handlePublish} />
        </Glass>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: layout.screenMargin,
    backgroundColor: 'rgba(8,7,13,0.72)',
  },
  card: {
    padding: 20,
    gap: 14,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  bookChoice: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 6,
    paddingHorizontal: 8,
    borderRadius: 14,
    borderWidth: 1,
  },
  quoteInputWrap: {
    borderRadius: radius.button,
    borderWidth: 1,
    padding: 14,
    minHeight: 100,
  },
  quoteInput: {
    fontFamily: fonts.serif,
    fontSize: 18,
    lineHeight: 26,
    minHeight: 72,
  },
  spoilerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 2,
  },
});
