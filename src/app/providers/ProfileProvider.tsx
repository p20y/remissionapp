import { type ReactNode, createContext, useContext, useEffect, useState } from 'react';

import type { Profile } from '../../data/models';
import { profileRepo } from '../../data/repos';
import { useAuth } from './AuthProvider';

export interface ProfileContextValue {
  profile: Profile | null;
  /** True until the first snapshot for the current user has arrived (or there is no user). */
  loading: boolean;
}

const ProfileContext = createContext<ProfileContextValue | undefined>(undefined);

/**
 * Live profile state, consumed by RootNavigator to decide Onboarding vs.
 * Main (ST-103) and by anything downstream that needs profile.name/isTeen/
 * etc. Must sit inside AuthProvider — it reads the signed-in uid from it.
 */
export function ProfileProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const uid = user?.uid;

  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!uid) {
      // Signed out (or auth hasn't resolved yet) — nothing to subscribe to.
      setProfile(null);
      setLoading(false);
      return;
    }

    setLoading(true);
    const unsubscribe = profileRepo.subscribe(
      (next) => {
        setProfile(next);
        setLoading(false);
      },
      (error) => {
        console.warn('[profile] subscription error:', error);
        setLoading(false);
      }
    );
    return unsubscribe;
  }, [uid]);

  return <ProfileContext.Provider value={{ profile, loading }}>{children}</ProfileContext.Provider>;
}

export function useProfile(): ProfileContextValue {
  const context = useContext(ProfileContext);
  if (!context) {
    throw new Error('useProfile must be used within a ProfileProvider');
  }
  return context;
}
