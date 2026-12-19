'use client';

import Chip from '@mui/material/Chip';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

import { uz } from '@/i18n/uz';
import { LOT_SORTS, type LotSort as Sort } from '@/shared/api/endpoints';

export interface LotSortProps {
  /** The match ordering only exists with a profile. */
  hasProfile: boolean;
  value: Sort | undefined;
  onChange: (next: Sort | undefined) => void;
}

/** Ordering as one-tap choices: all of them are visible and they read apart from the filters. */
export function LotSort({ hasProfile, value, onChange }: LotSortProps) {
  const sorts = LOT_SORTS.filter((sort) => hasProfile || sort !== 'match');
  const selected = sorts.find((sort) => sort === value) ?? 'endAt';

  return (
    <Stack direction="row" role="group" aria-label={uz.lots.sortLabel} useFlexGap sx={{ flexWrap: 'wrap', gap: 1, alignItems: 'center' }}>
      <Typography variant="body2" color="text.secondary">
        {uz.lots.sortLabel}:
      </Typography>
      {sorts.map((sort) => (
        <Chip
          key={sort}
          label={uz.lots.sort[sort]}
          color={sort === selected ? 'primary' : 'default'}
          variant={sort === selected ? 'filled' : 'outlined'}
          aria-pressed={sort === selected}
          onClick={() => onChange(sort === 'endAt' ? undefined : sort)}
        />
      ))}
    </Stack>
  );
}
