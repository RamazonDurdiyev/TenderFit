'use client';

import { useCallback, useSyncExternalStore } from 'react';

import type { Profile } from '@/shared/api/contracts';

import { clearProfile, parseStoredProfile, PROFILE_STORAGE_KEY, subscribeToProfile, writeProfile } from './profile-storage';

// useSyncExternalStore needs a stable snapshot: re-parse only when the raw string changes.
let cachedRaw: string | null = null;
let cachedProfile: Profile | null = null;

function getSnapshot(): Profile | null {
  const raw = window.localStorage.getItem(PROFILE_STORAGE_KEY);
  if (raw !== cachedRaw) {
    cachedRaw = raw;
    cachedProfile = parseStoredProfile(raw);
  }
  return cachedProfile;
}

/** The server has no profile. Components that need it render browser-only (see BrowserOnly). */
function getServerSnapshot(): Profile | null {
  return null;
}

export interface UseProfile {
  profile: Profile | null;
  save: (profile: Profile) => void;
  clear: () => void;
}

export function useProfile(): UseProfile {
  const profile = useSyncExternalStore(subscribeToProfile, getSnapshot, getServerSnapshot);
  const save = useCallback((next: Profile) => writeProfile(next), []);
  const clear = useCallback(() => clearProfile(), []);
  return { profile, save, clear };
}
