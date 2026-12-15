import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { Plus } from 'lucide-react-native';

import { Avatar } from '@/components/avatar';
import { ClubIcon } from '@/components/club-icon';
import { Gradient } from '@/components/gradient';
import { Text } from '@/components/text';
import { useClubs } from '@/data/clubs-store';
import { ME, people } from '@/data/mock';
import { usePassages } from '@/data/passages-store';
import { useProfile } from '@/data/profile-store';
import { useAppTheme } from '@/data/theme-store';
import { colors, gradients, layout } from '@/theme';

type Props = {
  onOpenGroup: (groupIndex: number) => void;
  onAddPassage: () => void;
};

const RING_SIZE = 66;
const INNER_SIZE = 58;

/**
 * Bandeau horizontal « Passages » en haut de l'Accueil :
 * citations et extraits de livres partagés par les clubs et lecteurs suivis.
 */
export function PassagesStrip({ onOpenGroup, onAddPassage }: Props) {
  const { groups, isGroupUnseen } = usePassages();
  const { allClubs } = useClubs();
  const { initials, avatarUri } = useProfile();
  const { palette } = useAppTheme();
  const me = people[ME];

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.scroll}
    >
      {/* Bouton Ajouter un passage */}
      <Pressable
        onPress={onAddPassage}
        accessibilityRole="button"
        accessibilityLabel="Partager un passage de livre"
        style={({ pressed }) => [styles.item, { opacity: pressed ? 0.72 : 1 }]}
      >
        <View
          style={[
            styles.addRing,
            { borderColor: palette.lineStrong, backgroundColor: palette.surface },
          ]}
        >
          <Avatar initials={initials} imageUri={avatarUri} tone={me.tone} size={INNER_SIZE} />
          <View
            style={[
              styles.plusBadge,
              { backgroundColor: palette.lavender, borderColor: palette.bg },
            ]}
          >
            <Plus size={13} color={palette.onAccent} strokeWidth={2.8} />
          </View>
        </View>
        <Text variant="caption" weight="medium" color={colors.ink2} numberOfLines={1} style={styles.label}>
          Partager
        </Text>
      </Pressable>

      {/* Cercles des clubs & lecteurs */}
      {groups.map((group, index) => {
        const unseen = isGroupUnseen(group);
        const isClub = group.sourceKind === 'club';
        const club = isClub ? allClubs[group.sourceId] : undefined;
        const person = !isClub ? people[group.sourceId] : undefined;
        const label = isClub
          ? club?.name ?? 'Club'
          : group.sourceId === ME
            ? 'Moi'
            : person?.name.split(' ')[0] ?? 'Lecteur';

        const inner = (
          <View style={[styles.innerCircle, { backgroundColor: palette.bg }]}>
            {isClub && club ? (
              <View style={styles.clubIconMask}>
                <ClubIcon category={club.category} icon={club.icon} size={INNER_SIZE - 4} />
              </View>
            ) : (
              <Avatar
                initials={group.sourceId === ME ? initials : person?.initials ?? '?'}
                imageUri={group.sourceId === ME ? avatarUri : undefined}
                tone={person?.tone ?? 'sf'}
                size={INNER_SIZE - 4}
              />
            )}
          </View>
        );

        return (
          <Pressable
            key={group.id}
            onPress={() => onOpenGroup(index)}
            accessibilityRole="button"
            accessibilityLabel={`Lire les passages de ${label}`}
            style={({ pressed }) => [styles.item, { opacity: pressed ? 0.72 : 1 }]}
          >
            <View style={styles.ringWrap}>
              {unseen ? (
                <Gradient {...gradients.avatarRing} style={styles.ring}>
                  {inner}
                </Gradient>
              ) : (
                <View style={[styles.ring, { borderWidth: 1.5, borderColor: palette.lineStrong, padding: 2.5 }]}>
                  {inner}
                </View>
              )}
              {unseen ? (
                <View style={[styles.unreadDot, { borderColor: palette.bg }]} />
              ) : null}
            </View>
            <Text
              variant="caption"
              weight={unseen ? 'semibold' : 'regular'}
              color={unseen ? colors.ink : colors.ink3}
              numberOfLines={1}
              style={styles.label}
            >
              {label}
            </Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: {
    paddingHorizontal: layout.screenMargin,
    paddingBottom: 4,
    gap: 14,
  },
  item: {
    width: 70,
    alignItems: 'center',
    gap: 6,
  },
  ringWrap: {
    position: 'relative',
  },
  ring: {
    width: RING_SIZE,
    height: RING_SIZE,
    borderRadius: RING_SIZE / 2,
    padding: 2.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addRing: {
    width: RING_SIZE,
    height: RING_SIZE,
    borderRadius: RING_SIZE / 2,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  innerCircle: {
    flex: 1,
    width: '100%',
    borderRadius: RING_SIZE / 2,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 2,
  },
  clubIconMask: {
    width: INNER_SIZE - 4,
    height: INNER_SIZE - 4,
    borderRadius: (INNER_SIZE - 4) / 2,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  plusBadge: {
    position: 'absolute',
    right: -1,
    bottom: -1,
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  unreadDot: {
    position: 'absolute',
    top: 2,
    right: 2,
    width: 11,
    height: 11,
    borderRadius: 6,
    backgroundColor: colors.like,
    borderWidth: 2,
  },
  label: {
    maxWidth: 70,
    textAlign: 'center',
  },
});
