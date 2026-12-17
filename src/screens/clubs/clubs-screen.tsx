import { useMemo, useState } from 'react';
import { Modal, Platform, Pressable, ScrollView, View } from 'react-native';
import { KeyboardAvoidingView } from 'react-native-keyboard-controller';
import Animated from 'react-native-reanimated';
import { useNavigation } from '@react-navigation/native';
import { Plus, Search, X } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '@/components/button';
import { InterestChip } from '@/components/chip';
import { Glass, GlassIconButton, GlassTabs, HeaderProfileButton } from '@/components/glass';
import { Screen } from '@/components/halo';
import { ScreenHeader, useHeaderScroll } from '@/components/screen-header';
import { SectionHeader } from '@/components/section-header';
import { Text } from '@/components/text';
import { TextField } from '@/components/text-field';
import { useClubs } from '@/data/clubs-store';
import { suggestedClubIds, type Club } from '@/data/mock';
import { useTabBarSpace } from '@/navigation/tab-bar';
import { colors, layout, type Category } from '@/theme';
import { ClubRow } from './club-row';
import { SuggestionCard } from './suggestion-card';

type Tab = 'mine' | 'discover';

const CLUB_CATEGORIES: { value: Category; label: string }[] = [
  { value: 'sf', label: 'Science-fiction' },
  { value: 'philo', label: 'Philosophie' },
  { value: 'classiques', label: 'Classiques' },
  { value: 'psycho', label: 'Psychologie' },
  { value: 'maghreb', label: 'Maghreb' },
  { value: 'perso', label: 'Dév. perso' },
];

/** Page 11 — Clubs : mes clubs, découverte et suggestions. */
export function ClubsScreen() {
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();
  const tabBarSpace = useTabBarSpace();
  const { scrollY, scrollHandler, headerSpace } = useHeaderScroll(true);
  const { allClubs, memberships, isMember, join, createClub, unreadOf } = useClubs();
  const [tab, setTab] = useState<Tab>('mine');
  const [query, setQuery] = useState('');
  const [createOpen, setCreateOpen] = useState(false);
  const [newName, setNewName] = useState('');
  const [newTopic, setNewTopic] = useState('');
  const [newCategory, setNewCategory] = useState<Category>('sf');

  const visible = useMemo(() => {
    const source =
      tab === 'mine'
        ? memberships.map((id) => allClubs[id]).filter(Boolean)
        : Object.values(allClubs).filter((c) => !memberships.includes(c.id));
    const q = normalize(query);
    return q ? source.filter((c) => normalize(`${c.name} ${c.topic}`).includes(q)) : source;
  }, [tab, allClubs, memberships, query]);

  const openClub = (club: Club) => navigation.navigate('ClubDetail', { clubId: club.id });
  const showSuggestions = tab === 'mine' && !query;

  const handleCreateClub = () => {
    if (!newName.trim()) return;
    const created = createClub({ name: newName, topic: newTopic, category: newCategory });
    setNewName('');
    setNewTopic('');
    setCreateOpen(false);
    setTab('mine');
    navigation.navigate('ClubDetail', { clubId: created.id });
  };

  return (
    <Screen halo="topLeft">
      {/* En-tête fixe : bouton vitré + sections vitrées intégrées. */}
      <ScreenHeader
        scrollY={scrollY}
        style={{ justifyContent: 'space-between' }}
        bottom={
          <GlassTabs
            tabs={[
              { value: 'mine', label: `Mes clubs · ${memberships.length}` },
              { value: 'discover', label: 'Découvrir' },
            ]}
            value={tab}
            onChange={setTab}
          />
        }
      >
        <Text variant="title" accessibilityRole="header">
          Clubs
        </Text>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <GlassIconButton
            icon={Plus}
            color={colors.lavender}
            accessibilityLabel="Créer un club"
            onPress={() => setCreateOpen(true)}
          />
          <HeaderProfileButton />
        </View>
      </ScreenHeader>

      <Animated.ScrollView
        onScroll={scrollHandler}
        scrollEventThrottle={16}
        scrollIndicatorInsets={{ top: headerSpace }}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingTop: headerSpace + 10,
          paddingBottom: tabBarSpace + 24,
          paddingLeft: insets.left,
          paddingRight: insets.right,
        }}
      >
        <View style={{ paddingHorizontal: layout.screenMargin, gap: 14 }}>
          <TextField
            icon={Search}
            placeholder="Rechercher un club"
            value={query}
            onChangeText={setQuery}
            returnKeyType="search"
            autoCorrect={false}
            clearButtonMode="while-editing"
            accessibilityLabel="Rechercher un club"
          />
        </View>

        <View style={{ paddingHorizontal: layout.screenMargin, marginTop: 16, gap: layout.listGap }}>
          {visible.map((club) => (
            <ClubRow
              key={club.id}
              club={club}
              unread={tab === 'mine' ? unreadOf(club.id, club.unread) : 0}
              onPress={() => openClub(club)}
              trailing={
                tab === 'discover' ? (
                  <Button size="sm" variant="outline" title="Rejoindre" onPress={() => join(club.id)} />
                ) : undefined
              }
            />
          ))}
          {visible.length === 0 ? (
            <Text variant="bodySm" color={colors.ink3} align="center" style={{ paddingVertical: 24 }}>
              {query
                ? `Aucun club ne correspond à «\u00A0${query}\u00A0».`
                : tab === 'mine'
                  ? "Tu ne fais partie d'aucun club pour l'instant."
                  : 'Tu as déjà rejoint tous les clubs. Bravo !'}
            </Text>
          ) : null}
        </View>

        {showSuggestions ? (
          <>
            <SectionHeader
              title="Suggestions pour toi"
              actionLabel="Voir tout"
              onAction={() => setTab('discover')}
              style={{ marginTop: 16, paddingHorizontal: layout.screenMargin }}
            />
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              style={{ marginTop: 14 }}
              contentContainerStyle={{ paddingHorizontal: layout.screenMargin, gap: 12 }}
            >
              {suggestedClubIds.map((id) => {
                const club = allClubs[id];
                if (!club) return null;
                return (
                  <SuggestionCard
                    key={id}
                    club={club}
                    joined={isMember(id)}
                    onJoin={() => join(id)}
                    onPress={() => openClub(club)}
                  />
                );
              })}
            </ScrollView>
          </>
        ) : null}
      </Animated.ScrollView>

      <Modal visible={createOpen} transparent animationType="fade" onRequestClose={() => setCreateOpen(false)}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={{ flex: 1, justifyContent: 'center', paddingHorizontal: layout.screenMargin, backgroundColor: 'rgba(8,7,13,0.72)' }}
        >
          <Pressable style={{ position: 'absolute', inset: 0 }} onPress={() => setCreateOpen(false)} />
          <Glass radius={26} strong style={{ padding: 20, gap: 16 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
              <Text variant="headlineSm">Créer un club</Text>
              <GlassIconButton icon={X} size={36} iconSize={18} accessibilityLabel="Fermer" onPress={() => setCreateOpen(false)} />
            </View>

            <View style={{ gap: 10 }}>
              <TextField
                placeholder="Nom du club (ex. Lectures nocturnes)"
                value={newName}
                onChangeText={setNewName}
                autoFocus
              />
              <TextField
                placeholder="Thème ou courte description (optionnel)"
                value={newTopic}
                onChangeText={setNewTopic}
              />
            </View>

            <View style={{ gap: 8 }}>
              <Text variant="overline" color={colors.ink3}>
                Catégorie
              </Text>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
                {CLUB_CATEGORIES.map((c) => (
                  <InterestChip
                    key={c.value}
                    label={c.label}
                    category={c.value}
                    selected={newCategory === c.value}
                    onPress={() => setNewCategory(c.value)}
                  />
                ))}
              </View>
            </View>

            <Button
              title="Créer et rejoindre"
              disabled={!newName.trim()}
              onPress={handleCreateClub}
            />
          </Glass>
        </KeyboardAvoidingView>
      </Modal>
    </Screen>
  );
}

/** Recherche insensible à la casse et aux accents. */
function normalize(s: string) {
  try {
    return s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
  } catch {
    return s.toLowerCase().trim();
  }
}
