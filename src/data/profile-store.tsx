import { createContext, use, useMemo, useState, type ReactNode } from 'react';

import type { Category } from '@/theme';
import { people, profile } from './mock';

export type ReadingStatus = 'a-lire' | 'en-cours' | 'lu';

export type ProfileInterest = {
  label: string;
  category: Category;
};

export type ReadingEntry = {
  bookId: string;
  progress: number;
};

export type UserShelves = {
  reading: ReadingEntry[];
  toRead: string[];
  read: string[];
};

type ProfileState = {
  displayName: string;
  handle: string;
  bio: string;
  initials: string;
  avatarUri?: string;
  interests: ProfileInterest[];
  goalTarget: number;
  goalDone: number;
  shelves: UserShelves;
  bookmarkedBookIds: string[];
  followedIds: string[];
  updateProfile: (patch: { displayName?: string; handle?: string; bio?: string; avatarUri?: string | null }) => void;
  setInterests: (next: ProfileInterest[]) => void;
  setGoalTarget: (target: number) => void;
  getBookStatus: (bookId: string) => ReadingStatus | null;
  setBookStatus: (bookId: string, status: ReadingStatus) => void;
  setBookProgress: (bookId: string, progress: number) => void;
  isBookBookmarked: (bookId: string) => boolean;
  toggleBookBookmark: (bookId: string) => void;
  isFollowing: (personId: string) => boolean;
  toggleFollow: (personId: string) => void;
};

const me = people[profile.personId];
const BASE_READ_COUNT = profile.shelves.read.length;

const ProfileContext = createContext<ProfileState | null>(null);

export function ProfileProvider({ children }: { children: ReactNode }) {
  const [displayName, setDisplayName] = useState(me.name);
  const [handle, setHandle] = useState(profile.handle);
  const [bio, setBio] = useState(profile.bio);
  const [avatarUri, setAvatarUri] = useState<string | undefined>(undefined);
  const [interests, setInterests] = useState<ProfileInterest[]>(profile.interests);
  const [goalTarget, setGoalTarget] = useState<number>(profile.goal.target);
  const [shelves, setShelves] = useState<UserShelves>({
    reading: profile.shelves.reading,
    toRead: profile.shelves.toRead,
    read: profile.shelves.read,
  });
  const [bookmarkedBookIds, setBookmarkedBookIds] = useState<string[]>(['pain-nu', 'fondation']);
  const [followedIds, setFollowedIds] = useState<string[]>(['yassine', 'imane', 'nora']);

  const initials = useMemo(() => {
    const parts = displayName.trim().split(/\s+/).filter(Boolean);
    if (parts.length === 0) return me.initials;
    return parts
      .slice(0, 2)
      .map((p) => p[0]?.toUpperCase() ?? '')
      .join('');
  }, [displayName]);

  const goalDone = Math.max(0, profile.goal.done + (shelves.read.length - BASE_READ_COUNT));

  const value = useMemo<ProfileState>(
    () => ({
      displayName,
      handle,
      bio,
      initials,
      avatarUri,
      interests,
      goalTarget,
      goalDone,
      shelves,
      bookmarkedBookIds,
      followedIds,
      updateProfile: (patch) => {
        if (patch.displayName !== undefined && patch.displayName.trim()) {
          setDisplayName(patch.displayName.trim());
        }
        if (patch.handle !== undefined && patch.handle.trim()) {
          setHandle(patch.handle.trim());
        }
        if (patch.bio !== undefined) {
          setBio(patch.bio.trim());
        }
        if (patch.avatarUri !== undefined) {
          setAvatarUri(patch.avatarUri ?? undefined);
        }
      },
      setInterests: (next) => setInterests(next),
      setGoalTarget: (target) => setGoalTarget(Math.max(1, Math.min(200, Math.round(target)))),
      getBookStatus: (bookId) => {
        if (shelves.reading.some((r) => r.bookId === bookId)) return 'en-cours';
        if (shelves.toRead.includes(bookId)) return 'a-lire';
        if (shelves.read.includes(bookId)) return 'lu';
        return null;
      },
      setBookStatus: (bookId, status) => {
        setShelves((prev) => {
          const existingReading = prev.reading.find((r) => r.bookId === bookId);
          const reading = prev.reading.filter((r) => r.bookId !== bookId);
          const toRead = prev.toRead.filter((id) => id !== bookId);
          const read = prev.read.filter((id) => id !== bookId);

          if (status === 'en-cours') {
            return {
              reading: [{ bookId, progress: existingReading?.progress ?? 0.15 }, ...reading],
              toRead,
              read,
            };
          }
          if (status === 'a-lire') {
            return { reading, toRead: [bookId, ...toRead], read };
          }
          return { reading, toRead, read: [bookId, ...read] };
        });
      },
      setBookProgress: (bookId, progress) => {
        const clamped = Math.max(0.05, Math.min(1, progress));
        setShelves((prev) => ({
          ...prev,
          reading: prev.reading.map((r) => (r.bookId === bookId ? { ...r, progress: clamped } : r)),
        }));
      },
      isBookBookmarked: (bookId) => bookmarkedBookIds.includes(bookId),
      toggleBookBookmark: (bookId) =>
        setBookmarkedBookIds((prev) =>
          prev.includes(bookId) ? prev.filter((x) => x !== bookId) : [...prev, bookId],
        ),
      isFollowing: (personId) => followedIds.includes(personId),
      toggleFollow: (personId) =>
        setFollowedIds((prev) =>
          prev.includes(personId) ? prev.filter((x) => x !== personId) : [...prev, personId],
        ),
    }),
    [displayName, handle, bio, initials, avatarUri, interests, goalTarget, goalDone, shelves, bookmarkedBookIds, followedIds],
  );

  return <ProfileContext value={value}>{children}</ProfileContext>;
}

export function useProfile() {
  const ctx = use(ProfileContext);
  if (!ctx) throw new Error('useProfile doit être utilisé sous <ProfileProvider>.');
  return ctx;
}
