/**
 * One function per backend endpoint used by the web app (backend TZ §8).
 */

import {
  LotDetailResponseSchema,
  LotListResponseSchema,
  type Profile,
  ReferenceResponseSchema,
  VerdictResponseSchema,
} from './contracts';
import { requestJson } from './http-client';

export interface LotFilters {
  category?: string;
  region?: string;
}

export interface LotListParams extends LotFilters {
  page: number;
  pageSize: number;
  profile: Profile | null;
}

export function getReference(signal?: AbortSignal) {
  return requestJson('/reference', { schema: ReferenceResponseSchema, signal });
}

export function getLots({ category, region, page, pageSize, profile }: LotListParams, signal?: AbortSignal) {
  return requestJson('/lots', {
    schema: LotListResponseSchema,
    signal,
    query: {
      category,
      region,
      status: 'open',
      sort: 'endAt',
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
