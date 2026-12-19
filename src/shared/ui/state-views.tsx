'use client';

import ErrorOutlineIcon from '@mui/icons-material/ErrorOutlineOutlined';
import InboxOutlinedIcon from '@mui/icons-material/InboxOutlined';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Skeleton from '@mui/material/Skeleton';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import type { ReactNode } from 'react';

import { uz } from '@/i18n/uz';
import { isApiError } from '@/shared/api/api-error';

/** Maps any error to a user-facing Uzbek message by its stable code. */
export function errorMessage(error: unknown): string {
  if (!isApiError(error)) return uz.errors.generic;
  switch (error.code) {
    case 'NETWORK':
      return uz.errors.network;
    case 'TIMEOUT':
      return uz.errors.timeout;
    case 'NO_DATA':
      return uz.errors.noData;
    case 'LOT_NOT_FOUND':
      return uz.errors.lotNotFound;
    case 'INVALID_LOT_REFERENCE':
      return uz.errors.invalidReference;
    case 'VALIDATION_ERROR':
      return uz.errors.validation;
    default:
      return uz.errors.generic;
  }
}

export function ErrorState({ error, onRetry, action }: { error: unknown; onRetry?: () => void; action?: ReactNode }) {
  const retryable = onRetry && (!isApiError(error) || error.isTransient || error.code === 'CONTRACT_MISMATCH');
  return (
    <Box role="alert" sx={{ textAlign: 'center', py: 6, px: 2 }}>
      <ErrorOutlineIcon color="error" sx={{ fontSize: 40 }} aria-hidden />
      <Typography sx={{ mt: 1 }}>{errorMessage(error)}</Typography>
      <Stack direction="row" spacing={1} sx={{ justifyContent: 'center', mt: 2 }}>
        {retryable && (
          <Button variant="contained" onClick={onRetry}>
            {uz.common.retry}
          </Button>
        )}
        {action}
      </Stack>
    </Box>
  );
}

export function EmptyState({ title, hint, action }: { title: string; hint?: string; action?: ReactNode }) {
  return (
    <Box sx={{ textAlign: 'center', py: 6, px: 2 }}>
      <InboxOutlinedIcon color="disabled" sx={{ fontSize: 40 }} aria-hidden />
      <Typography sx={{ mt: 1, fontWeight: 600 }}>{title}</Typography>
      {hint && (
        <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
          {hint}
        </Typography>
      )}
      {action && <Box sx={{ mt: 2 }}>{action}</Box>}
    </Box>
  );
}

export function CardListSkeleton({ count = 4 }: { count?: number }) {
  return (
    <Stack spacing={1.5} aria-busy="true">
      {Array.from({ length: count }, (_, i) => (
        <Card key={i}>
          <CardContent>
            <Skeleton width="85%" height={28} />
            <Skeleton width="60%" />
            <Skeleton width="40%" />
          </CardContent>
        </Card>
      ))}
    </Stack>
  );
}
