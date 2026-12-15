import { createContext, use, useMemo, useState, type ReactNode } from 'react';

import { initialPassageGroups, ME, type Passage, type PassageGroup } from './mock';

type AddPassageInput = {
  bookId: string;
  quote: string;
  pageLabel?: string;
  note?: string;
  spoiler?: boolean;
};

type PassagesState = {
  groups: PassageGroup[];
  seenIds: string[];
  likedIds: string[];
  savedIds: string[];
  isGroupUnseen: (group: PassageGroup) => boolean;
  markSeen: (passageId: string) => void;
  toggleLike: (passageId: string) => void;
  toggleSave: (passageId: string) => void;
  addPassage: (input: AddPassageInput) => { groupIndex: number; passage: Passage };
};

const PassagesContext = createContext<PassagesState | null>(null);

export function PassagesProvider({ children }: { children: ReactNode }) {
  const [groups, setGroups] = useState<PassageGroup[]>(initialPassageGroups);
  const [seenIds, setSeenIds] = useState<string[]>([]);
  const [likedIds, setLikedIds] = useState<string[]>([]);
  const [savedIds, setSavedIds] = useState<string[]>([]);

  const value = useMemo<PassagesState>(
    () => ({
      groups,
      seenIds,
      likedIds,
      savedIds,
      isGroupUnseen: (group) => group.passages.some((p) => !seenIds.includes(p.id)),
      markSeen: (id) => setSeenIds((prev) => (prev.includes(id) ? prev : [...prev, id])),
      toggleLike: (id) =>
        setLikedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id])),
      toggleSave: (id) =>
        setSavedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id])),
      addPassage: ({ bookId, quote, pageLabel, note, spoiler }) => {
        const passage: Passage = {
          id: `p-${Date.now()}`,
          bookId,
          quote: quote.trim(),
          pageLabel: pageLabel?.trim() || undefined,
          note: note?.trim() || undefined,
          spoiler: !!spoiler,
          time: "à l'instant",
          likes: 0,
        };
        setGroups((prev) => {
          const existingIdx = prev.findIndex((g) => g.sourceKind === 'person' && g.sourceId === ME);
          if (existingIdx >= 0) {
            const existing = prev[existingIdx];
            const updated: PassageGroup = {
              ...existing,
              passages: [passage, ...existing.passages],
            };
            return [updated, ...prev.filter((_, i) => i !== existingIdx)];
          }
          const created: PassageGroup = {
            id: `pg-${ME}`,
            sourceKind: 'person',
            sourceId: ME,
            passages: [passage],
          };
          return [created, ...prev];
        });
        return { groupIndex: 0, passage };
      },
    }),
    [groups, seenIds, likedIds, savedIds],
  );

  return <PassagesContext value={value}>{children}</PassagesContext>;
}

export function usePassages() {
  const ctx = use(PassagesContext);
  if (!ctx) throw new Error('usePassages doit être utilisé sous <PassagesProvider>.');
  return ctx;
}
