import { useEffect, useState } from 'react';
import { Modal, Pressable, Share, StyleSheet, Text as RNText, View } from 'react-native';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import { Bookmark, ChevronRight, Eye, Heart, Share2, X } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Avatar } from '@/components/avatar';
import { BookCover } from '@/components/book-cover';
import { ClubIcon } from '@/components/club-icon';
import { Glass, GlassIconButton } from '@/components/glass';
import { Text } from '@/components/text';
import { useClubs } from '@/data/clubs-store';
import { books, ME, people } from '@/data/mock';
import { usePassages } from '@/data/passages-store';
import { useProfile } from '@/data/profile-store';
import { colors, fonts, layout } from '@/theme';

type Props = {
  groupIndex: number | null;
  onClose: () => void;
  onOpenBook: (bookId: string) => void;
};

/**
 * Visionneuse éditoriale plein écran pour les « Passages » :
 * navigation calme au toucher (sans minuteur stressant), citation en Spectral serif,
 * protection spoiler floutée, et accès direct à la fiche du livre.
 */
export function PassageViewerModal({ groupIndex, onClose, onOpenBook }: Props) {
  const insets = useSafeAreaInsets();
  const { groups, likedIds, savedIds, markSeen, toggleLike, toggleSave } = usePassages();
  const { allClubs } = useClubs();
  const { displayName, initials, avatarUri } = useProfile();

  const [activeGroupIdx, setActiveGroupIdx] = useState(0);
  const [activePassageIdx, setActivePassageIdx] = useState(0);
  const [revealedIds, setRevealedIds] = useState<string[]>([]);

  useEffect(() => {
    if (groupIndex !== null) {
      setActiveGroupIdx(groupIndex);
      setActivePassageIdx(0);
    }
  }, [groupIndex]);

  const visible = groupIndex !== null;
  const group = groups[activeGroupIdx];
  const passage = group?.passages[activePassageIdx];

  useEffect(() => {
    if (visible && passage) {
      markSeen(passage.id);
    }
  }, [visible, passage, markSeen]);

  if (!visible || !group || !passage) return null;

  const book = books[passage.bookId] ?? books.fondation;
  const isClub = group.sourceKind === 'club';
  const club = isClub ? allClubs[group.sourceId] : undefined;
  const person = !isClub ? people[group.sourceId] : undefined;
  const sourceName = isClub
    ? club?.name ?? 'Club'
    : group.sourceId === ME
      ? displayName
      : person?.name ?? 'Lecteur';

  const liked = likedIds.includes(passage.id);
  const saved = savedIds.includes(passage.id);
  const isSpoilerHidden = !!passage.spoiler && !revealedIds.includes(passage.id);

  const goNext = () => {
    if (activePassageIdx < group.passages.length - 1) {
      setActivePassageIdx((i) => i + 1);
    } else if (activeGroupIdx < groups.length - 1) {
      setActiveGroupIdx((g) => g + 1);
      setActivePassageIdx(0);
    } else {
      onClose();
    }
  };

  const goPrev = () => {
    if (activePassageIdx > 0) {
      setActivePassageIdx((i) => i - 1);
    } else if (activeGroupIdx > 0) {
      const prevGroup = groups[activeGroupIdx - 1];
      setActiveGroupIdx((g) => g - 1);
      setActivePassageIdx(Math.max(0, prevGroup.passages.length - 1));
    }
  };

  const handleShare = () => {
    Share.share({
      message: `« ${passage.quote} » — ${book.title} (${book.author}) sur Warak`,
    });
  };

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.root}>
        {/* Fond teinté selon la palette du livre */}
        <LinearGradient
          colors={[book.palette[2], '#0B0914', '#08070D']}
          locations={[0, 0.55, 1]}
          style={StyleSheet.absoluteFill}
        />

        {/* Barre supérieure : segments + source + fermer */}
        <View
          style={[
            styles.topArea,
            {
              paddingTop: Math.max(insets.top, 14) + 8,
              paddingLeft: layout.screenMargin + insets.left,
              paddingRight: layout.screenMargin + insets.right,
            },
          ]}
        >
          <View style={styles.progressRow}>
            {group.passages.map((p, idx) => (
              <View
                key={p.id}
                style={[
                  styles.progressSegment,
                  {
                    backgroundColor:
                      idx <= activePassageIdx ? colors.lavender : 'rgba(255,255,255,0.2)',
                  },
                ]}
              />
            ))}
          </View>

          <View style={styles.sourceRow}>
            <View style={styles.sourceMeta}>
              {isClub && club ? (
                <ClubIcon category={club.category} icon={club.icon} size={38} />
              ) : (
                <Avatar
                  initials={group.sourceId === ME ? initials : person?.initials ?? '?'}
                  imageUri={group.sourceId === ME ? avatarUri : undefined}
                  tone={person?.tone ?? 'sf'}
                  size={38}
                />
              )}
              <View style={{ flex: 1 }}>
                <Text variant="bodyStrong" color="#F4F2FB" numberOfLines={1}>
                  {sourceName}
                </Text>
                <Text variant="caption" color="#B9B5CE">
                  {passage.time}
                  {passage.pageLabel ? ` · ${passage.pageLabel}` : ''}
                </Text>
              </View>
            </View>
            <GlassIconButton icon={X} size={40} iconSize={20} color="#F4F2FB" accessibilityLabel="Fermer" onPress={onClose} />
          </View>
        </View>

        {/* Zone centrale éditoriale avec zones tactiles gauche/droite */}
        <View style={styles.centerStage}>
          <Pressable
            style={styles.tapLeft}
            onPress={goPrev}
            accessibilityRole="button"
            accessibilityLabel="Passage précédent"
          />
          <Pressable
            style={styles.tapRight}
            onPress={goNext}
            accessibilityRole="button"
            accessibilityLabel="Passage suivant"
          />

          <View
            pointerEvents="box-none"
            style={[
              styles.quoteCardWrap,
              {
                paddingLeft: layout.screenMargin + insets.left,
                paddingRight: layout.screenMargin + insets.right,
              },
            ]}
          >
            <Glass radius={28} strong style={styles.quoteCard}>
              <RNText style={styles.quoteMark}>“</RNText>
              <RNText style={styles.quoteText}>{passage.quote}</RNText>

              {passage.note ? (
                <Text variant="bodySm" color="#B9B5CE" style={styles.noteText}>
                  {passage.note}
                </Text>
              ) : null}

              <View style={styles.attributionRow}>
                <View style={styles.attributionLine} />
                <Text variant="label" color="#C9B8FF" numberOfLines={1}>
                  {book.author}
                </Text>
              </View>

              {isSpoilerHidden ? (
                <View style={[StyleSheet.absoluteFill, styles.spoilerOverlay]}>
                  <BlurView intensity={65} tint="dark" style={StyleSheet.absoluteFill} />
                  <View style={[StyleSheet.absoluteFill, { backgroundColor: 'rgba(8,7,13,0.55)' }]} />
                  <Text variant="overline" color="#F472B6">
                    Contient un spoiler
                  </Text>
                  <Text variant="bodySm" color="#B9B5CE" align="center" style={{ maxWidth: 240 }}>
                    Ce passage révèle un moment important de « {book.title} ».
                  </Text>
                  <Pressable
                    onPress={() => setRevealedIds((prev) => [...prev, passage.id])}
                    style={({ pressed }) => ({ opacity: pressed ? 0.75 : 1, marginTop: 6 })}
                  >
                    <Glass radius={999} style={styles.revealBtn}>
                      <Eye size={16} color="#F4F2FB" />
                      <Text variant="label" weight="semibold" color="#F4F2FB">
                        Révéler le passage
                      </Text>
                    </Glass>
                  </Pressable>
                </View>
              ) : null}
            </Glass>
          </View>
        </View>

        {/* Barre inférieure : fiche du livre + J'aime / Enregistrer / Partager */}
        <View
          style={[
            styles.bottomBar,
            {
              paddingBottom: Math.max(insets.bottom, 18) + 8,
              paddingLeft: layout.screenMargin + insets.left,
              paddingRight: layout.screenMargin + insets.right,
            },
          ]}
        >
          <Pressable
            onPress={() => {
              onClose();
              onOpenBook(book.id);
            }}
            accessibilityRole="button"
            accessibilityLabel={`Voir la fiche de ${book.title}`}
            style={({ pressed }) => ({ flex: 1, opacity: pressed ? 0.75 : 1 })}
          >
            <Glass radius={20} strong style={styles.bookPill}>
              <BookCover book={book} width={34} height={48} showText={false} />
              <View style={{ flex: 1 }}>
                <Text variant="bodyStrong" color="#F4F2FB" numberOfLines={1}>
                  {book.title}
                </Text>
                <Text variant="caption" color="#B9B5CE" numberOfLines={1}>
                  Voir la fiche du livre
                </Text>
              </View>
              <ChevronRight size={18} color="#C9B8FF" />
            </Glass>
          </Pressable>

          <Pressable
            onPress={() => toggleLike(passage.id)}
            accessibilityRole="button"
            accessibilityLabel="Aimer ce passage"
            style={({ pressed }) => ({ opacity: pressed ? 0.7 : 1 })}
          >
            <Glass radius={24} strong style={styles.actionChip}>
              <Heart
                size={19}
                color={liked ? colors.like : '#F4F2FB'}
                fill={liked ? colors.like : 'none'}
              />
              <Text variant="caption" weight="semibold" color={liked ? colors.like : '#F4F2FB'}>
                {passage.likes + (liked ? 1 : 0)}
              </Text>
            </Glass>
          </Pressable>

          <GlassIconButton
            icon={Bookmark}
            size={48}
            iconSize={20}
            color={saved ? colors.lavender : '#F4F2FB'}
            accessibilityLabel="Enregistrer la citation"
            onPress={() => toggleSave(passage.id)}
          />

          <GlassIconButton
            icon={Share2}
            size={48}
            iconSize={19}
            color="#F4F2FB"
            accessibilityLabel="Partager la citation"
            onPress={handleShare}
          />
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#08070D',
  },
  topArea: {
    zIndex: 20,
    gap: 12,
  },
  progressRow: {
    flexDirection: 'row',
    gap: 6,
  },
  progressSegment: {
    flex: 1,
    height: 3,
    borderRadius: 2,
  },
  sourceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  sourceMeta: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  centerStage: {
    flex: 1,
    justifyContent: 'center',
    position: 'relative',
  },
  tapLeft: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
    width: '30%',
    zIndex: 5,
  },
  tapRight: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    right: 0,
    width: '70%',
    zIndex: 5,
  },
  quoteCardWrap: {
    zIndex: 10,
  },
  quoteCard: {
    padding: 26,
    gap: 16,
  },
  quoteMark: {
    fontFamily: fonts.serifSemiBold,
    fontSize: 54,
    lineHeight: 46,
    color: colors.lavender,
    marginBottom: -12,
  },
  quoteText: {
    fontFamily: fonts.serif,
    fontSize: 25,
    lineHeight: 35,
    color: '#F4F2FB',
  },
  noteText: {
    marginTop: 4,
    lineHeight: 20,
  },
  attributionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 4,
  },
  attributionLine: {
    width: 24,
    height: 1.5,
    backgroundColor: colors.lavender,
    borderRadius: 1,
  },
  spoilerOverlay: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    gap: 10,
    zIndex: 20,
  },
  revealBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 18,
    paddingVertical: 11,
  },
  bottomBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    zIndex: 20,
  },
  bookPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 8,
    paddingHorizontal: 10,
  },
  actionChip: {
    height: 48,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
});
