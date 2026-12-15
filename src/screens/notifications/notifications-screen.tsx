import { useMemo, useState } from 'react';
import { Pressable, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import Animated from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '@/components/button';
import { GlassTabs, HeaderProfileButton } from '@/components/glass';
import { Screen } from '@/components/halo';
import { ScreenHeader, useHeaderScroll } from '@/components/screen-header';
import { Text } from '@/components/text';
import { useClubs } from '@/data/clubs-store';
import { clubs, initialNotifications, type AppNotification, type NotificationKind } from '@/data/mock';
import { useTabBarSpace } from '@/navigation/tab-bar';
import { colors, layout } from '@/theme';
import { NotificationRow, NotificationThumb } from './notification-row';

type Filter = 'all' | 'mentions' | 'clubs' | 'followers';

const FILTERS: { value: Filter; label: string; kinds?: NotificationKind[] }[] = [
  { value: 'all', label: 'Tout' },
  { value: 'mentions', label: 'Mentions', kinds: ['like', 'comment'] },
  { value: 'clubs', label: 'Clubs', kinds: ['invite'] },
  { value: 'followers', label: 'Abonnés', kinds: ['follow'] },
];

const GROUPS = [
  { value: 'today', label: "Aujourd'hui" },
  { value: 'week', label: 'Cette semaine' },
] as const;

/** Page 14 — Notifications / Activité (onglet de la barre du bas). */
export function NotificationsScreen() {
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();
  const tabBarSpace = useTabBarSpace();
  const { scrollY, scrollHandler, headerSpace } = useHeaderScroll(true);
  const { join } = useClubs();
  const [items, setItems] = useState<AppNotification[]>(initialNotifications);
  const [filter, setFilter] = useState<Filter>('all');
  const [invites, setInvites] = useState<Record<string, 'accepted' | 'declined'>>({});
  const [followed, setFollowed] = useState<Record<string, boolean>>({});

  const visible = useMemo(() => {
    const kinds = FILTERS.find((f) => f.value === filter)?.kinds;
    return kinds ? items.filter((n) => kinds.includes(n.kind)) : items;
  }, [items, filter]);

  const markRead = (id: string) => setItems((all) => all.map((n) => (n.id === id ? { ...n, unread: false } : n)));
  const markAllRead = () => setItems((all) => all.map((n) => ({ ...n, unread: false })));

  const open = (n: AppNotification) => {
    markRead(n.id);
    if (n.kind === 'like' || n.kind === 'comment') navigation.navigate('Avis', { bookId: n.bookId });
    else if (n.kind === 'recommendation' && n.bookId) navigation.navigate('Livre', { bookId: n.bookId });
    else if (n.kind === 'invite' && n.clubId) navigation.navigate('ClubDetail', { clubId: n.clubId });
  };

  const answerInvite = (n: AppNotification, answer: 'accepted' | 'declined') => {
    markRead(n.id);
    setInvites((s) => ({ ...s, [n.id]: answer }));
    if (answer === 'accepted' && n.clubId) join(n.clubId);
  };

  const trailingFor = (n: AppNotification) => {
    if (n.kind === 'follow' && n.actorId) {
      const on = !!followed[n.actorId];
      return (
        <Button
          size="sm"
          variant={on ? 'secondary' : 'outline'}
          title={on ? 'Abonné' : 'Suivre'}
          onPress={() => setFollowed((s) => ({ ...s, [n.actorId!]: !on }))}
        />
      );
    }
    if (n.bookId && n.kind !== 'comment') return <NotificationThumb bookId={n.bookId} />;
    if (n.unread) return <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: colors.lavender }} />;
    return null;
  };

  const actionsFor = (n: AppNotification) => {
    if (n.kind !== 'invite') return undefined;
    const answer = invites[n.id];
    if (answer) {
      return (
        <Text variant="label" color={answer === 'accepted' ? colors.lavender : colors.ink3}>
          {answer === 'accepted'
            ? `Tu as rejoint «\u00A0${clubs[n.clubId!].name}\u00A0».`
            : 'Invitation refusée.'}
        </Text>
      );
    }
    return (
      <View style={{ flexDirection: 'row', gap: 10 }}>
        <Button size="md" title="Accepter" onPress={() => answerInvite(n, 'accepted')} />
        <Button size="md" variant="secondary" title="Refuser" onPress={() => answerInvite(n, 'declined')} />
      </View>
    );
  };

  return (
    <Screen halo="topRight">
      <ScreenHeader
        scrollY={scrollY}
        style={{ justifyContent: 'space-between', gap: 10 }}
        bottom={
          <GlassTabs
            tabs={FILTERS.map((f) => ({ value: f.value, label: f.label }))}
            value={filter}
            onChange={setFilter}
          />
        }
      >
        <Text variant="title" accessibilityRole="header" numberOfLines={1}>
          Activité
        </Text>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
          <Pressable accessibilityRole="button" onPress={markAllRead} hitSlop={10}>
            {({ pressed }) => (
              <Text variant="label" color={colors.lavender} style={{ opacity: pressed ? 0.6 : 1 }}>
                Tout lire
              </Text>
            )}
          </Pressable>
          <HeaderProfileButton />
        </View>
      </ScreenHeader>

      <Animated.ScrollView
        onScroll={scrollHandler}
        scrollEventThrottle={16}
        scrollIndicatorInsets={{ top: headerSpace }}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingTop: headerSpace + 12,
          paddingBottom: tabBarSpace + 24,
          paddingLeft: insets.left,
          paddingRight: insets.right,
        }}
      >
        {GROUPS.map((g) => {
          const group = visible.filter((n) => n.group === g.value);
          if (group.length === 0) return null;
          return (
            <View key={g.value} style={{ marginBottom: 8 }}>
              <Text
                variant="overline"
                color={colors.ink3}
                style={{ paddingHorizontal: layout.screenMargin, marginBottom: 8 }}
              >
                {g.label}
              </Text>
              {group.map((n) => (
                <NotificationRow
                  key={n.id}
                  item={n}
                  onPress={n.kind === 'follow' ? undefined : () => open(n)}
                  trailing={trailingFor(n)}
                  actions={actionsFor(n)}
                />
              ))}
            </View>
          );
        })}
        {visible.length === 0 ? (
          <Text variant="bodySm" color={colors.ink3} align="center" style={{ paddingVertical: 32 }}>
            {"Rien de neuf ici pour l'instant."}
          </Text>
        ) : null}
      </Animated.ScrollView>
    </Screen>
  );
}
