'use client';

import MenuItem from '@mui/material/MenuItem';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';

import { uz } from '@/i18n/uz';
import type { ReferenceResponse } from '@/shared/api/contracts';
import type { LotFilters as Filters } from '@/shared/api/endpoints';

const ALL = '';

export interface LotFiltersProps {
  reference: ReferenceResponse | undefined;
  value: Filters;
  onChange: (next: Filters) => void;
}

export function LotFilters({ reference, value, onChange }: LotFiltersProps) {
  const disabled = !reference;
  return (
    <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5}>
      <TextField
        select
        size="small"
        fullWidth
        disabled={disabled}
        label={uz.lots.filterCategory}
        value={value.category ?? ALL}
        onChange={(e) => onChange({ ...value, category: e.target.value || undefined })}
      >
        <MenuItem value={ALL}>{uz.lots.filterAll}</MenuItem>
        {reference?.categories.map((c) => (
          <MenuItem key={c.id} value={c.id}>
            {c.labelUz}
          </MenuItem>
        ))}
      </TextField>
      <TextField
        select
        size="small"
        fullWidth
        disabled={disabled}
        label={uz.lots.filterRegion}
        value={value.region ?? ALL}
        onChange={(e) => onChange({ ...value, region: e.target.value || undefined })}
      >
        <MenuItem value={ALL}>{uz.lots.filterAll}</MenuItem>
        {reference?.regions.map((r) => (
          <MenuItem key={r.key} value={r.key}>
            {r.nameUz}
          </MenuItem>
        ))}
      </TextField>
    </Stack>
  );
}
