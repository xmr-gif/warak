import { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { ChevronLeft } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { InterestChip } from '@/components/chip';
import { Screen } from '@/components/halo';
import { IconButton } from '@/components/icon-button';
import { Text } from '@/components/text';
import { Button } from '@/components/ui/button';
import { Text as UIText } from '@/components/ui/text';
import { useProfile } from '@/data/profile-store';
import type { RootStackParamList } from '@/navigation/types';
import { colors, layout, type Category } from '@/theme';

type InterestItem = {
  id: string;
  label: string;
  category: Category;
};

const INTERESTS: InterestItem[] = [
  { id: 'perso', label: 'Développement personnel', category: 'perso' },
  { id: 'psycho', label: 'Psychologie', category: 'psycho' },
  { id: 'sf', label: 'Science-fiction', category: 'sf' },
  { id: 'classiques', label: 'Classiques', category: 'classiques' },
  { id: 'philo', label: 'Philosophie', category: 'philo' },
  { id: 'maghreb', label: 'Romans maghrébins', category: 'maghreb' },
  { id: 'polar', label: 'Polar et thriller', category: 'psycho' },
  { id: 'poesie', label: 'Poésie', category: 'perso' },
  { id: 'histoire', label: 'Histoire', category: 'philo' },
  { id: 'fantasy', label: 'Fantasy', category: 'sf' },
  { id: 'bio', label: 'Biographies', category: 'classiques' },
  { id: 'spiritualite', label: 'Spiritualité', category: 'philo' },
  { id: 'business', label: 'Business', category: 'perso' },
  { id: 'manga', label: 'Manga et BD', category: 'sf' },
  { id: 'sciences', label: 'Sciences', category: 'sf' },
];

export function InterestsScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const insets = useSafeAreaInsets();
  const { setInterests } = useProfile();

  const [selected, setSelected] = useState<string[]>([
    'perso',
    'psycho',
    'sf',
    'classiques',
    'philo',
  ]);

  const toggleInterest = (id: string) => {
    setSelected((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleFinish = () => {
    const chosen = INTERESTS.filter((item) => selected.includes(item.id)).map((item) => ({
      label: item.label,
      category: item.category,
    }));
    if (chosen.length > 0) setInterests(chosen);
    navigation.navigate('Tabs');
  };

  return (
    <Screen halo="top">
      <ScrollView
        contentContainerStyle={[
          styles.container,
          { paddingTop: Math.max(insets.top, 16), paddingBottom: Math.max(insets.bottom, 24) },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* En-tête avec indicateur d'étape */}
        <View style={styles.headerRow}>
          <IconButton
            icon={ChevronLeft}
            variant="surface"
            iconSize={22}
            accessibilityLabel="Retour"
            onPress={() => (navigation.canGoBack() ? navigation.goBack() : navigation.navigate('Register'))}
          />
          <View style={styles.stepIndicator}>
            <Text variant="caption" weight="medium" color={colors.ink2}>
              Étape 2 sur 2
            </Text>
            <View style={styles.stepPills}>
              <View style={[styles.pill, styles.pillActive]} />
              <View style={[styles.pill, styles.pillActive]} />
            </View>
          </View>
        </View>

        {/* Titre & sous-titre */}
        <View style={styles.titleSection}>
          <Text variant="title" style={styles.title}>
            {"Qu'est-ce qui te fait\nvibrer ?"}
          </Text>
          <Text variant="body" color={colors.ink2} style={styles.subtitle}>
            {"Choisis au moins 3 centres d'intérêt. On s'en sert pour te recommander des livres et des clubs."}
          </Text>
        </View>

        {/* Compteur sélectionné */}
        <Text variant="overline" color={colors.ink3} style={styles.counterText}>
          {`${selected.length} SÉLECTIONNÉ${selected.length > 1 ? 'S' : ''}`}
        </Text>

        {/* Grille de chips d'intérêts */}
        <View style={styles.chipsWrap}>
          {INTERESTS.map((item) => {
            const isSelected = selected.includes(item.id);
            return (
              <InterestChip
                key={item.id}
                label={item.label}
                category={item.category}
                selected={isSelected}
                size="md"
                onPress={() => toggleInterest(item.id)}
              />
            );
          })}
        </View>

        {/* Actions */}
        <View style={styles.actions}>
          <Button
            variant="default"
            size="default"
            className="w-full"
            disabled={selected.length < 3}
            onPress={handleFinish}
            accessibilityLabel="Valider les centres d'intérêt"
          >
            <UIText>Découvrir mes lectures</UIText>
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onPress={handleFinish}
            accessibilityLabel="Passer cette étape"
          >
            <UIText className="text-sm font-medium text-[#B9B5CE]">{"Passer pour l'instant"}</UIText>
          </Button>
        </View>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: layout.screenMargin,
    paddingBottom: 32,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  stepIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  stepPills: {
    flexDirection: 'row',
    gap: 4,
  },
  pill: {
    width: 24,
    height: 4,
    borderRadius: 2,
  },
  pillActive: {
    backgroundColor: colors.lavender,
  },
  titleSection: {
    marginBottom: 16,
  },
  title: {
    lineHeight: 36,
  },
  subtitle: {
    marginTop: 8,
    lineHeight: 22,
  },
  counterText: {
    marginBottom: 16,
  },
  chipsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: 28,
  },
  actions: {
    gap: 10,
    alignItems: 'center',
  },
});
