'use client';

import { useQuery } from '@tanstack/react-query';

import type { Profile } from '@/shared/api/contracts';
import { evaluateLot, getLot } from '@/shared/api/endpoints';
import { queryKeys } from '@/shared/api/query-keys';

/**
 * The verdict endpoint is a pure computation (POST only because it takes a
 * body), so it is cached as a query keyed by lot and profile.
 */
export function useVerdict(ref: string, profile: Profile | null) {
  return useQuery({
    queryKey: profile ? queryKeys.verdict(ref, profile) : ['verdict', ref, 'no-profile'],
    queryFn: ({ signal }) => evaluateLot(ref, profile!, signal),
    enabled: profile !== null,
  });
}

/** Lot details without a verdict, for visitors who have not set a profile yet. */
export function useLotDetail(ref: string, enabled: boolean) {
  return useQuery({
    queryKey: queryKeys.lot(ref),
    queryFn: ({ signal }) => getLot(ref, signal),
    enabled,
  });
}
