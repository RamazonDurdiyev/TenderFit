'use client';

import { keepPreviousData, useInfiniteQuery } from '@tanstack/react-query';

import type { Profile } from '@/shared/api/contracts';
import { getLots, type LotFilters } from '@/shared/api/endpoints';
import { queryKeys } from '@/shared/api/query-keys';

export const LOTS_PAGE_SIZE = 20;

/** Open lots, paged; each item carries a verdict summary when a profile is given. */
export function useLots(filters: LotFilters, profile: Profile | null) {
  return useInfiniteQuery({
    queryKey: queryKeys.lots(filters, profile),
    queryFn: ({ pageParam, signal }) => getLots({ ...filters, profile, page: pageParam, pageSize: LOTS_PAGE_SIZE }, signal),
    initialPageParam: 1,
    // Keep the list on screen while a new sort or filter loads.
    placeholderData: keepPreviousData,
    getNextPageParam: (last) => (last.page * last.pageSize < last.total ? last.page + 1 : undefined),
  });
}
