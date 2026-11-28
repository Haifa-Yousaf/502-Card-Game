import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { clearSavedGame } from '../services/savedGame';
import { Profile, clearProfile, loadProfile, saveProfile } from '../services/profile';

interface ProfileValue {
  /** False until the stored profile has been read. */
  ready: boolean;
  /** null means logged out. */
  profile: Profile | null;
  login: (profile: Profile) => Promise<void>;
  updateProfile: (profile: Profile) => Promise<void>;
  logout: () => Promise<void>;
}

const ProfileContext = createContext<ProfileValue | null>(null);

export function ProfileProvider({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = useState(false);
  const [profile, setProfile] = useState<Profile | null>(null);

  useEffect(() => {
    let cancelled = false;
    loadProfile().then((p) => {
      if (cancelled) return;
      setProfile(p);
      setReady(true);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const updateProfile = useCallback(async (p: Profile) => {
    setProfile(p);
    await saveProfile(p);
  }, []);

  const login = updateProfile;

  const logout = useCallback(async () => {
    // A saved game belongs to the player who started it, so it goes with the session.
    await Promise.all([clearProfile(), clearSavedGame()]);
    setProfile(null);
  }, []);

  const value = useMemo(() => ({ ready, profile, login, updateProfile, logout }), [ready, profile, login, updateProfile, logout]);
  return <ProfileContext.Provider value={value}>{children}</ProfileContext.Provider>;
}

export function useProfile(): ProfileValue {
  const ctx = useContext(ProfileContext);
  if (!ctx) throw new Error('useProfile must be used inside ProfileProvider');
  return ctx;
}

/** The logged-in player's name (screens that need it are only reachable when logged in). */
export function usePlayerName(): string {
  return useProfile().profile?.name ?? 'Player';
}
