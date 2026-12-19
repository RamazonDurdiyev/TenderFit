/**
 * Persists the supplier profile in localStorage (no login in this product).
 *
 * Stored shape: { version: 1, profile: Profile, savedAt: ISO }.
 * Anything unreadable, outdated or schema-invalid is treated as "no profile".
 */

import { z } from 'zod';

import { type Profile, ProfileSchema } from '@/shared/api/contracts';

export const PROFILE_STORAGE_KEY = 'tenderfit.profile.v1';
const CHANGE_EVENT = 'tenderfit:profile-change';

const StoredProfileSchema = z.object({
  version: z.literal(1),
  profile: ProfileSchema,
  savedAt: z.iso.datetime({ offset: true }),
});

export function readProfile(storage: Storage = window.localStorage): Profile | null {
  return parseStoredProfile(storage.getItem(PROFILE_STORAGE_KEY));
}

export function parseStoredProfile(raw: string | null): Profile | null {
  if (!raw) return null;
  try {
    const parsed = StoredProfileSchema.safeParse(JSON.parse(raw));
    return parsed.success ? parsed.data.profile : null;
  } catch {
    return null;
  }
}

export function writeProfile(profile: Profile, storage: Storage = window.localStorage, now: Date = new Date()): void {
  const value = { version: 1 as const, profile: ProfileSchema.parse(profile), savedAt: now.toISOString() };
  storage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(value));
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

export function clearProfile(storage: Storage = window.localStorage): void {
  storage.removeItem(PROFILE_STORAGE_KEY);
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

/** Notifies on changes from this tab (custom event) and other tabs (storage event). */
export function subscribeToProfile(onChange: () => void): () => void {
  const onStorage = (event: StorageEvent) => {
    if (event.key === null || event.key === PROFILE_STORAGE_KEY) onChange();
  };
  window.addEventListener(CHANGE_EVENT, onChange);
  window.addEventListener('storage', onStorage);
  return () => {
    window.removeEventListener(CHANGE_EVENT, onChange);
    window.removeEventListener('storage', onStorage);
  };
}
