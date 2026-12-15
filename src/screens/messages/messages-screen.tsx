import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated from 'react-native-reanimated';
import { useNavigation } from '@react-navigation/native';
import { Bell, BellOff, Search } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ClubIcon } from '@/components/club-icon';
import { GlassIconButton, GlassTabs, HeaderProfileButton } from '@/components/glass';
import { Screen } from '@/components/halo';
import { ScreenHeader, useHeaderScroll } from '@/components/screen-header';
import { Text } from '@/components/text';
import { TextField } from '@/components/text-field';
import { useClubs } from '@/data/clubs-store';
import { people } from '@/data/mock';
import { useAppTheme } from '@/data/theme-store';
import { useTabBarSpace } from '@/navigation/tab-bar';
import { colors, layout } from '@/theme';

type Filter = 'all' | 'unread' | 'muted';

export function MessagesScreen() {
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();
  const tabBarSpace = useTabBarSpace();
  const { palette } = useAppTheme();
  const { scrollY, scrollHandler, headerSpace } = useHeaderScroll(true);
  const { allClubs, memberships, messagesOf, unreadOf, isMuted, toggleMute } = useClubs();

  const [filter, setFilter] = useState<Filter>('all');
  const [query, setQuery] = useState('');

  const threads = useMemo(() => {
    const q = query.trim().toLowerCase();
    return memberships
      .map((id) => allClubs[id])
      .filter(Boolean)
      .filter((club) => {
        const muted = isMuted(club.id);
        const unread = unreadOf(club.id, club.unread);
        if (filter === 'unread' && unread === 0) return false;
        if (filter === 'muted' && !muted) return false;
        if (q) {
          const msgs = messagesOf(club.id);
          const lastText = msgs[msgs.length - 1]?.text ?? '';
          return `${club.name} ${club.topic} ${lastText}`.toLowerCase().includes(q);
        }
        return true;
      });
  }, [memberships, allClubs, filter, query, isMuted, unreadOf, messagesOf]);

  return (
    <Screen halo="topLeft">
      <ScreenHeader
        scrollY={scrollY}
        style={{ justifyContent: 'space-between' }}
        bottom={
          <GlassTabs
            tabs={[
              { value: 'all', label: 'Tous' },
              { value: 'unread', label: 'Non lus' },
              { value: 'muted', label: 'En sourdine' },
            ]}
            value={filter}
            onChange={setFilter}
          />
        }
      >
        <Text variant="title" accessibilityRole="header">
          Messages
        </Text>
        <HeaderProfileButton />
      </ScreenHeader>

      <Animated.ScrollView
        onScroll={scrollHandler}
        scrollEventThrottle={16}
        scrollIndicatorInsets={{ top: headerSpace }}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingTop: headerSpace + 12,
          paddingBottom: tabBarSpace + 24,
          paddingLeft: insets.left,
          paddingRight: insets.right,
        }}
      >
        <View style={{ paddingHorizontal: layout.screenMargin, marginBottom: 14 }}>
          <TextField
            icon={Search}
            placeholder="Rechercher une discussion..."
            value={query}
            onChangeText={setQuery}
            clearButtonMode="while-editing"
            height={48}
          />
        </View>

        <View style={{ paddingHorizontal: layout.screenMargin, gap: 6 }}>
          {threads.map((club) => {
            const msgs = messagesOf(club.id);
            const last = msgs[msgs.length - 1];
            const lastAuthor = last ? people[last.authorId]?.short : undefined;
            const preview = last
              ? `${lastAuthor ? `${lastAuthor} : ` : ''}${last.text}`
              : 'Nouvelle discussion de club';
            const muted = isMuted(club.id);
            const unread = unreadOf(club.id, club.unread);

            return (
              <Pressable
                key={club.id}
                onPress={() => navigation.navigate('ClubChat', { clubId: club.id })}
                accessibilityRole="button"
                accessibilityLabel={`Ouvrir la discussion ${club.name}`}
                style={({ pressed }) => [
                  styles.row,
                  {
                    backgroundColor: palette.surface,
                    borderColor: palette.line,
                    opacity: pressed ? 0.78 : muted ? 0.72 : 1,
                  },
                ]}
              >
                <View style={styles.iconWrap}>
                  <ClubIcon category={club.category} icon={club.icon} size={48} />
                  {unread > 0 && !muted ? <View style={styles.unreadDot} /> : null}
                </View>

                <View style={styles.meta}>
                  <View style={styles.titleLine}>
                    <Text variant="bodyStrong" numberOfLines={1} style={{ flex: 1 }}>
                      {club.name}
                    </Text>
                    <Text variant="caption" color={colors.ink3}>
                      {last?.time ?? 'Maintenant'}
                    </Text>
                  </View>

                  <View style={styles.previewLine}>
                    <Text variant="bodySm" color={colors.ink2} numberOfLines={1} style={{ flex: 1 }}>
                      {preview}
                    </Text>
                    {muted ? (
                      <Text variant="caption" color={colors.ink3}>
                        Muet
                      </Text>
                    ) : unread > 0 ? (
                      <View style={[styles.unreadBadge, { backgroundColor: palette.lavender }]}>
                        <Text variant="caption" weight="bold" color={palette.onAccent}>
                          {unread}
                        </Text>
                      </View>
                    ) : null}
                  </View>
                </View>

                <GlassIconButton
                  icon={muted ? BellOff : Bell}
                  size={38}
                  iconSize={17}
                  color={muted ? palette.ink3 : palette.lavender}
                  accessibilityLabel={
                    muted ? `Réactiver les notifications de ${club.name}` : `Mettre ${club.name} en sourdine`
                  }
                  onPress={() => toggleMute(club.id)}
                />
              </Pressable>
            );
          })}

          {threads.length === 0 ? (
            <View style={{ paddingVertical: 40, alignItems: 'center', gap: 6 }}>
              <Text variant="bodyStrong">Aucune discussion</Text>
              <Text variant="bodySm" color={colors.ink3} align="center">
                {filter === 'muted'
                  ? 'Aucun club en sourdine pour le moment.'
                  : filter === 'unread'
                    ? 'Tous vos messages sont lus.'
                    : 'Rejoignez un club pour commencer à discuter.'}
              </Text>
            </View>
          ) : null}
        </View>
      </Animated.ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 12,
    borderRadius: 20,
    borderWidth: 1,
  },
  iconWrap: {
    position: 'relative',
  },
  unreadDot: {
    position: 'absolute',
    top: -2,
    left: -2,
    width: 11,
    height: 11,
    borderRadius: 6,
    backgroundColor: colors.like,
    borderWidth: 2,
    borderColor: colors.bg,
  },
  meta: {
    flex: 1,
    gap: 4,
  },
  titleLine: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  previewLine: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  unreadBadge: {
    minWidth: 22,
    height: 22,
    borderRadius: 11,
    paddingHorizontal: 6,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
