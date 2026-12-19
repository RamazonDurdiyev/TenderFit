'use client';

import { useQuery } from '@tanstack/react-query';

import { getReference } from './endpoints';
import { queryKeys } from './query-keys';

/** Category and region options. Static for the lifetime of a snapshot. */
export function useReference() {
  return useQuery({
    queryKey: queryKeys.reference(),
    queryFn: ({ signal }) => getReference(signal),
    staleTime: Infinity,
  });
}
