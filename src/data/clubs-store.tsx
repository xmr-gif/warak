import { createContext, use, useMemo, useState, type ReactNode } from 'react';

import type { Category } from '@/theme';
import { clubs as initialClubs, initialMemberships, initialMessages, ME, type Club, type Message } from './mock';

/**
 * État partagé des clubs pendant la session : clubs, adhésions et messages.
 * Clubs, fiche club et discussion lisent la même source, ce qui garde
 * les écrans cohérents. À brancher plus tard sur l'API.
 */
type ClubsState = {
  allClubs: Record<string, Club>;
  isMember: (clubId: string) => boolean;
  memberships: string[];
  join: (clubId: string) => void;
  leave: (clubId: string) => void;
  createClub: (input: { name: string; topic: string; category: Category }) => Club;
  mutedClubs: string[];
  isMuted: (clubId: string) => boolean;
  toggleMute: (clubId: string) => void;
  messagesOf: (clubId: string) => Message[];
  send: (clubId: string, text: string) => void;
  toggleLike: (clubId: string, messageId: string) => void;
  markRead: (clubId: string) => void;
  unreadOf: (clubId: string, initial: number) => number;
};

const ClubsContext = createContext<ClubsState | null>(null);

const categoryTopics: Record<Category, string> = {
  sf: 'Science-fiction',
  philo: 'Philosophie',
  classiques: 'Classiques',
  psycho: 'Psychologie',
  perso: 'Développement personnel',
  maghreb: 'Littérature maghrébine',
};

export function ClubsProvider({ children }: { children: ReactNode }) {
  const [allClubs, setAllClubs] = useState<Record<string, Club>>(initialClubs);
  const [memberships, setMemberships] = useState<string[]>(initialMemberships);
  const [messages, setMessages] = useState<Record<string, Message[]>>(initialMessages);
  const [readClubs, setReadClubs] = useState<string[]>([]);
  const [mutedClubs, setMutedClubs] = useState<string[]>([]);

  const value = useMemo<ClubsState>(
    () => ({
      allClubs,
      memberships,
      isMember: (id) => memberships.includes(id),
      join: (id) => setMemberships((m) => (m.includes(id) ? m : [...m, id])),
      leave: (id) => setMemberships((m) => m.filter((x) => x !== id)),
      createClub: ({ name, topic, category }) => {
        const id = `club-${Date.now()}`;
        const created: Club = {
          id,
          name: name.trim(),
          topic: topic.trim() || categoryTopics[category],
          category,
          icon: category === 'sf' ? 'planet' : category === 'philo' ? 'chat' : 'book',
          members: 1,
          online: 1,
          visibility: 'Public',
          bookId: 'fondation',
          chapter: 1,
          chapters: 12,
          unread: 0,
          memberIds: [ME],
          admins: [ME],
          threads: [
            {
              id: `t-${Date.now()}`,
              title: 'Bienvenue dans le club ! Présentez-vous',
              replies: 0,
              lastActivity: "à l'instant",
            },
          ],
        };
        setAllClubs((prev) => ({ ...prev, [id]: created }));
        setMemberships((m) => [id, ...m]);
        return created;
      },
      mutedClubs,
      isMuted: (id) => mutedClubs.includes(id),
      toggleMute: (id) =>
        setMutedClubs((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id])),
      messagesOf: (id) => messages[id] ?? [],
      send: (id, text) =>
        setMessages((all) => ({
          ...all,
          [id]: [
            ...(all[id] ?? []),
            {
              id: `m${Date.now()}`,
              authorId: ME,
              text,
              time: nowHHMM(),
              status: 'sent',
            },
          ],
        })),
      toggleLike: (id, messageId) =>
        setMessages((all) => ({
          ...all,
          [id]: (all[id] ?? []).map((m) =>
            m.id === messageId
              ? { ...m, likedByMe: !m.likedByMe, likes: (m.likes ?? 0) + (m.likedByMe ? -1 : 1) }
              : m,
          ),
        })),
      markRead: (id) => setReadClubs((r) => (r.includes(id) ? r : [...r, id])),
      unreadOf: (id, initial) => (readClubs.includes(id) || mutedClubs.includes(id) ? 0 : initial),
    }),
    [allClubs, memberships, messages, readClubs, mutedClubs],
  );

  return <ClubsContext value={value}>{children}</ClubsContext>;
}

function nowHHMM() {
  const d = new Date();
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

export function useClubs() {
  const ctx = use(ClubsContext);
  if (!ctx) throw new Error('useClubs doit être utilisé sous <ClubsProvider>.');
  return ctx;
}
