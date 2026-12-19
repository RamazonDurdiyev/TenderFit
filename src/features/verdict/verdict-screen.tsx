'use client';

import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Skeleton from '@mui/material/Skeleton';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import NextLink from 'next/link';

import { useProfile } from '@/shared/profile/use-profile';
import { uz } from '@/i18n/uz';
import { ApiError, isApiError } from '@/shared/api/api-error';
import { parseLotReference } from '@/shared/lib/lot-reference';
import { BrowserOnly } from '@/shared/ui/browser-only';
import { ErrorState } from '@/shared/ui/state-views';

import { Checklist } from './checklist';
import { LotHeader } from './lot-header';
import { SignalList } from './signal-list';
import { SimilarDeals } from './similar-deals';
import { useLotDetail, useVerdict } from './use-verdict';
import { VerdictHero } from './verdict-hero';

function VerdictSkeleton() {
  return (
    <Stack spacing={2} aria-busy="true">
      <Card>
        <CardContent>
          <Skeleton variant="rounded" width={180} height={56} />
          <Skeleton width="90%" height={32} sx={{ mt: 2 }} />
          <Skeleton width="60%" />
        </CardContent>
      </Card>
      <Card>
        <CardContent>
          {Array.from({ length: 6 }, (_, i) => (
            <Skeleton key={i} height={44} />
          ))}
        </CardContent>
      </Card>
    </Stack>
  );
}

function BackToLots() {
  return (
    <Button component={NextLink} href="/lots" variant="outlined">
      {uz.common.back}
    </Button>
  );
}

function errorAction(error: unknown) {
  if (isApiError(error) && error.code === 'VALIDATION_ERROR') {
    return (
      <Button component={NextLink} href="/profile" variant="outlined">
        {uz.lots.fillProfile}
      </Button>
    );
  }
  return <BackToLots />;
}

function DepositNote({ messageUz, sourceUrl }: { messageUz: string; sourceUrl: string }) {
  return (
    <Alert role="status" severity="info">
      <strong>{uz.lot.deposit}:</strong> {messageUz}{' '}
      <a href={sourceUrl} target="_blank" rel="noopener noreferrer">
        {uz.common.lotPage}
      </a>
    </Alert>
  );
}

/** With a profile: full verdict. */
function VerdictView({ lotRef }: { lotRef: string }) {
  const { profile } = useProfile();
  const verdict = useVerdict(lotRef, profile);
  const detail = useLotDetail(lotRef, profile === null);

  if (!profile) {
    if (detail.isPending) return <VerdictSkeleton />;
    if (detail.isError) return <ErrorState error={detail.error} onRetry={() => detail.refetch()} action={errorAction(detail.error)} />;
    return (
      <Stack spacing={2}>
        <Card>
          <CardContent sx={{ p: { xs: 2, sm: 3 } }}>
            <LotHeader lot={detail.data.lot} meta={detail.data.meta} />
          </CardContent>
        </Card>
        <Alert
          role="status"
          severity="info"
          action={
            <Button component={NextLink} href="/profile" color="inherit" size="small">
              {uz.lots.fillProfile}
            </Button>
          }
        >
          {uz.lot.noProfile}
        </Alert>
        <DepositNote messageUz={detail.data.deposit.messageUz} sourceUrl={detail.data.deposit.sourceUrl} />
      </Stack>
    );
  }

  if (verdict.isPending) return <VerdictSkeleton />;
  if (verdict.isError) return <ErrorState error={verdict.error} onRetry={() => verdict.refetch()} action={errorAction(verdict.error)} />;

  const data = verdict.data;
  return (
    <Stack spacing={2}>
      <VerdictHero data={data} />
      <SignalList signals={data.signals} competitionLevel={data.competitionLevel} />
      {/* The deposit amount is never in the source data; always point to the lot page. */}
      <DepositNote messageUz={uz.lot.depositCheck} sourceUrl={data.lot.sourceUrl} />
      <SimilarDeals similarDeals={data.similarDeals} />
      <Checklist items={data.checklist} />
      <Typography variant="body2" sx={{ textAlign: 'center', fontWeight: 600 }}>
        {data.disclaimerUz}
      </Typography>
    </Stack>
  );
}

export function VerdictScreen({ lotRef }: { lotRef: string }) {
  const parsed = parseLotReference(lotRef);
  if (!parsed.ok) {
    return <ErrorState error={new ApiError('INVALID_LOT_REFERENCE', 400, 'Invalid lot reference')} action={<BackToLots />} />;
  }
  return (
    <BrowserOnly fallback={<VerdictSkeleton />} reason="The verdict depends on the profile in localStorage.">
      <VerdictView lotRef={parsed.ref} />
    </BrowserOnly>
  );
}
