import { createContext, use, useMemo, useState, type ReactNode } from 'react';

import { people, profile } from './mock';

type ProfileState = {
  displayName: string;
  handle: string;
  bio: string;
  initials: string;
  avatarUri?: string;
  updateProfile: (patch: { displayName?: string; handle?: string; bio?: string; avatarUri?: string | null }) => void;
};

const me = people[profile.personId];

const ProfileContext = createContext<ProfileState>({
  displayName: me.name,
  handle: profile.handle,
  bio: profile.bio,
  initials: me.initials,
  avatarUri: undefined,
  updateProfile: () => {},
});

export function ProfileProvider({ children }: { children: ReactNode }) {
  const [displayName, setDisplayName] = useState(me.name);
  const [handle, setHandle] = useState(profile.handle);
  const [bio, setBio] = useState(profile.bio);
  const [avatarUri, setAvatarUri] = useState<string | undefined>(undefined);

  const initials = useMemo(() => {
    const parts = displayName.trim().split(/\s+/).filter(Boolean);
    if (parts.length === 0) return me.initials;
    return parts
      .slice(0, 2)
      .map((p) => p[0]?.toUpperCase() ?? '')
      .join('');
  }, [displayName]);

  const value = useMemo<ProfileState>(
    () => ({
      displayName,
      handle,
      bio,
      initials,
      avatarUri,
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
    }),
    [displayName, handle, bio, initials, avatarUri],
  );

  return <ProfileContext value={value}>{children}</ProfileContext>;
}

export function useProfile() {
  return use(ProfileContext);
}
