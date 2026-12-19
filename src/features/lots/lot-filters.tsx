'use client';

import Box from '@mui/material/Box';
import MenuItem from '@mui/material/MenuItem';
import TextField from '@mui/material/TextField';

import { uz } from '@/i18n/uz';
import { type ReferenceResponse, VerdictValueSchema } from '@/shared/api/contracts';
import { CLOSING_IN_DAYS, type LotFilters as Filters } from '@/shared/api/endpoints';

const ALL = '';

interface Option {
  value: string;
  label: string;
}

function FilterSelect({
  label,
  value,
  options,
  disabled,
  onChange,
}: {
  label: string;
  value: string;
  options: Option[];
  disabled?: boolean;
  onChange: (next: string) => void;
}) {
  return (
    <TextField select size="small" fullWidth disabled={disabled} label={label} value={value} onChange={(e) => onChange(e.target.value)}>
      {options.map((option) => (
        <MenuItem key={option.value} value={option.value}>
          {option.label}
        </MenuItem>
      ))}
    </TextField>
  );
}

export interface LotFiltersProps {
  reference: ReferenceResponse | undefined;
  /** The verdict filter only exists with a profile. */
  hasProfile: boolean;
  value: Filters;
  onChange: (next: Filters) => void;
}

export function LotFilters({ reference, hasProfile, value, onChange }: LotFiltersProps) {
  const all = { value: ALL, label: uz.lots.filterAll };
  return (
    <Box sx={{ display: 'grid', gap: 1.5, gridTemplateColumns: { xs: '1fr 1fr', md: 'repeat(4, 1fr)' } }}>
      {hasProfile && (
        <FilterSelect
          label={uz.lots.filterVerdict}
          value={value.verdict ?? ALL}
          options={[all, ...VerdictValueSchema.options.map((v) => ({ value: v, label: uz.verdict[v] }))]}
          onChange={(next) => onChange({ ...value, verdict: VerdictValueSchema.options.find((v) => v === next) })}
        />
      )}
      <FilterSelect
        label={uz.lots.filterClosing}
        value={value.closingInDays ? String(value.closingInDays) : ALL}
        options={[all, ...CLOSING_IN_DAYS.map((days) => ({ value: String(days), label: uz.lots.closingWithin(days) }))]}
        onChange={(next) => onChange({ ...value, closingInDays: CLOSING_IN_DAYS.find((d) => String(d) === next) })}
      />
      <FilterSelect
        label={uz.lots.filterCategory}
        disabled={!reference}
        value={reference ? (value.category ?? ALL) : ALL}
        options={[all, ...(reference?.categories.map((c) => ({ value: c.id, label: c.labelUz })) ?? [])]}
        onChange={(next) => onChange({ ...value, category: next || undefined })}
      />
      <FilterSelect
        label={uz.lots.filterRegion}
        disabled={!reference}
        value={reference ? (value.region ?? ALL) : ALL}
        options={[all, ...(reference?.regions.map((r) => ({ value: r.key, label: r.nameUz })) ?? [])]}
        onChange={(next) => onChange({ ...value, region: next || undefined })}
      />
    </Box>
  );
}
