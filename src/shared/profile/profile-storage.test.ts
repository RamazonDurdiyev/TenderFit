import { describe, expect, it, vi } from 'vitest';

import { syntheticProfile } from '@/test/fixtures/synthetic-api';

import { clearProfile, PROFILE_STORAGE_KEY, readProfile, subscribeToProfile, writeProfile } from './profile-storage';

describe('profile storage', () => {
  it('round-trips a valid profile with version and timestamp', () => {
    writeProfile(syntheticProfile, localStorage, new Date('2026-12-19T00:00:00Z'));
    expect(JSON.parse(localStorage.getItem(PROFILE_STORAGE_KEY)!)).toEqual({
      version: 1,
      profile: syntheticProfile,
      savedAt: '2026-12-19T00:00:00.000Z',
    });
    expect(readProfile()).toEqual(syntheticProfile);
  });

  it.each([
    ['missing', null],
    ['corrupt JSON', '{not json'],
    ['wrong version', JSON.stringify({ version: 2, profile: syntheticProfile, savedAt: '2026-12-19T00:00:00Z' })],
    ['no categories', JSON.stringify({ version: 1, profile: { ...syntheticProfile, categories: [] }, savedAt: '2026-12-19T00:00:00Z' })],
    ['negative value', JSON.stringify({ version: 1, profile: { ...syntheticProfile, maxContractValue: -1 }, savedAt: '2026-12-19T00:00:00Z' })],
  ])('treats %s data as no profile', (_, raw) => {
    if (raw !== null) localStorage.setItem(PROFILE_STORAGE_KEY, raw);
    expect(readProfile()).toBeNull();
  });

  it('refuses to write an invalid profile', () => {
    expect(() => writeProfile({ ...syntheticProfile, categories: [] })).toThrow();
    expect(localStorage.getItem(PROFILE_STORAGE_KEY)).toBeNull();
  });

  it('notifies subscribers on save and clear', () => {
    const listener = vi.fn();
    const unsubscribe = subscribeToProfile(listener);
    writeProfile(syntheticProfile);
    clearProfile();
    expect(listener).toHaveBeenCalledTimes(2);
    unsubscribe();
    writeProfile(syntheticProfile);
    expect(listener).toHaveBeenCalledTimes(2);
  });
});
