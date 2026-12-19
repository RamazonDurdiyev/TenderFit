/**
 * One function per backend endpoint used by the web app (backend TZ §8).
 */

import {
  LotDetailResponseSchema,
  LotListResponseSchema,
  type Profile,
  ReferenceResponseSchema,
  VerdictResponseSchema,
  type VerdictValue,
} from './contracts';
import { requestJson } from './http-client';

export const LOT_SORTS = ['endAt', 'newest', 'budget', 'match'] as const;
export type LotSort = (typeof LOT_SORTS)[number];
export const CLOSING_IN_DAYS = [3, 7, 14] as const;

export interface LotFilters {
  category?: string;
  region?: string;
  closingInDays?: number;
  /** Needs a profile, as does `sort: 'match'`; both are left out of the request without one. */
  verdict?: VerdictValue;
  sort?: LotSort;
}

export interface LotListParams extends LotFilters {
  page: number;
  pageSize: number;
  profile: Profile | null;
}

export function getReference(signal?: AbortSignal) {
  return requestJson('/reference', { schema: ReferenceResponseSchema, signal });
}

export function getLots(
  { category, region, closingInDays, verdict, sort = 'endAt', page, pageSize, profile }: LotListParams,
  signal?: AbortSignal,
) {
  return requestJson('/lots', {
    schema: LotListResponseSchema,
    signal,
    query: {
      category,
      region,
      closingInDays,
      verdict: profile ? verdict : undefined,
      status: 'open',
      sort: sort === 'match' && !profile ? 'endAt' : sort,
      page,
      pageSize,
      // The backend expects all three profile params together, or none.
      ...(profile && {
        profileCategories: profile.categories.join(','),
        profileRegions: profile.regions.join(','),
        maxContractValue: profile.maxContractValue,
      }),
    },
  });
}

export function getLot(ref: string, signal?: AbortSignal) {
  return requestJson(`/lots/${encodeURIComponent(ref)}`, { schema: LotDetailResponseSchema, signal });
}

export function evaluateLot(ref: string, profile: Profile, signal?: AbortSignal) {
  return requestJson(`/lots/${encodeURIComponent(ref)}/verdict`, {
    method: 'POST',
    body: profile,
    schema: VerdictResponseSchema,
    signal,
  });
}
