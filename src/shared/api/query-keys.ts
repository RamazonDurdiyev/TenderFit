import type { Profile } from './contracts';
import type { LotFilters } from './endpoints';

/** Central query keys so cache entries are shared and invalidated consistently. */
export const queryKeys = {
  reference: () => ['reference'] as const,
  lots: (filters: LotFilters, profile: Profile | null) => ['lots', filters, profile] as const,
  lot: (ref: string) => ['lot', ref] as const,
  verdict: (ref: string, profile: Profile) => ['verdict', ref, profile] as const,
};
