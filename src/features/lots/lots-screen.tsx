'use client';

import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import NextLink from 'next/link';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useCallback, useMemo } from 'react';

import { useProfile } from '@/shared/profile/use-profile';
import { uz } from '@/i18n/uz';
import { VerdictValueSchema } from '@/shared/api/contracts';
import { CLOSING_IN_DAYS, LOT_SORTS, type LotFilters as Filters } from '@/shared/api/endpoints';
import { useReference } from '@/shared/api/use-reference';
import { BrowserOnly } from '@/shared/ui/browser-only';
import { DataAsOf } from '@/shared/ui/data-as-of';
import { CardListSkeleton, EmptyState, ErrorState } from '@/shared/ui/state-views';

import { LotCard } from './lot-card';
import { LotFilters } from './lot-filters';
import { LotReferenceInput } from './lot-reference-input';
import { LotSort } from './lot-sort';
import { useLots } from './use-lots';

/** Keeps a URL value only if it is one of the allowed ones, so a hand-edited link cannot break the request. */
function oneOf<T extends string | number>(allowed: readonly T[], raw: string | null): T | undefined {
  return allowed.find((value) => String(value) === raw);
}

/** Filters live in the URL so a filtered list survives reloads and can be shared. */
function useUrlFilters(): [Filters, (next: Filters) => void] {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();

  const filters = useMemo<Filters>(
    () => ({
      category: searchParams.get('category') ?? undefined,
      region: searchParams.get('region') ?? undefined,
      closingInDays: oneOf(CLOSING_IN_DAYS, searchParams.get('closingInDays')),
      verdict: oneOf(VerdictValueSchema.options, searchParams.get('verdict')),
      sort: oneOf(LOT_SORTS, searchParams.get('sort')),
    }),
    [searchParams],
  );

  const setFilters = useCallback(
    (next: Filters) => {
      const params = new URLSearchParams();
      for (const [key, value] of Object.entries(next)) {
        if (value) params.set(key, String(value));
      }
      const query = params.toString();
      router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false });
    },
    [router, pathname],
  );

  return [filters, setFilters];
}

function LotsContent() {
  const { profile } = useProfile();
  const reference = useReference();
  const [filters, setFilters] = useUrlFilters();
  const lots = useLots(filters, profile);
  // Without a profile the verdict filter is not applied, so it does not count as active.
  const hasFilters = Boolean(filters.category || filters.region || filters.closingInDays || (profile && filters.verdict));
  const resetFilters = hasFilters ? (
    <Button onClick={() => setFilters({ sort: filters.sort })}>{uz.lots.resetFilters}</Button>
  ) : undefined;

  const firstPage = lots.data?.pages[0];
  const items = lots.data?.pages.flatMap((page) => page.items) ?? [];

  return (
    <Stack spacing={2}>
      {!profile && (
        <Alert
          role="status"
          severity="info"
          action={
            <Button component={NextLink} href="/profile" color="inherit" size="small">
              {uz.lots.fillProfile}
            </Button>
          }
        >
          {uz.lots.noProfile}
        </Alert>
      )}

      <LotFilters reference={reference.data} hasProfile={Boolean(profile)} value={filters} onChange={setFilters} />

      <LotSort hasProfile={Boolean(profile)} value={filters.sort} onChange={(sort) => setFilters({ ...filters, sort })} />

      {firstPage && (
        <Stack direction="row" sx={{ justifyContent: 'space-between', alignItems: 'baseline' }}>
          <Typography variant="body2" sx={{ fontWeight: 600 }}>
            {uz.lots.total(firstPage.total)}
          </Typography>
          <DataAsOf meta={firstPage.meta} />
        </Stack>
      )}

      {lots.isPending ? (
        <CardListSkeleton />
      ) : lots.isError ? (
        <ErrorState error={lots.error} onRetry={() => lots.refetch()} action={resetFilters} />
      ) : items.length === 0 ? (
        <EmptyState title={uz.lots.empty} hint={hasFilters ? uz.lots.emptyHint : undefined} action={resetFilters} />
      ) : (
        <Stack spacing={1.5} aria-busy={lots.isPlaceholderData} sx={{ opacity: lots.isPlaceholderData ? 0.6 : 1 }}>
          {items.map(({ lot, verdict }) => (
            <LotCard key={lot.id} lot={lot} verdict={verdict} />
          ))}
          {lots.hasNextPage && !lots.isPlaceholderData && (
            <Button variant="outlined" onClick={() => lots.fetchNextPage()} loading={lots.isFetchingNextPage}>
              {uz.common.loadMore}
            </Button>
          )}
        </Stack>
      )}
    </Stack>
  );
}

export function LotsScreen() {
  return (
    <Stack spacing={2}>
      <Typography variant="h1">{uz.lots.title}</Typography>
      <LotReferenceInput />
      <BrowserOnly fallback={<CardListSkeleton />} reason="Verdict badges depend on the profile in localStorage.">
        <LotsContent />
      </BrowserOnly>
    </Stack>
  );
}
