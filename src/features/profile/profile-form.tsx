'use client';

import Autocomplete from '@mui/material/Autocomplete';
import Button from '@mui/material/Button';
import InputAdornment from '@mui/material/InputAdornment';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import { type FormEvent, useMemo, useState } from 'react';

import { uz } from '@/i18n/uz';
import { type CategoryRef, type Profile, PROFILE_LIMITS, type ReferenceResponse, type RegionRef } from '@/shared/api/contracts';
import { formatAmount } from '@/shared/lib/format';

export interface ProfileFormProps {
  reference: ReferenceResponse;
  initial: Profile | null;
  onSave: (profile: Profile) => void;
  onClear: () => void;
}

interface FormErrors {
  categories?: string;
  maxContractValue?: string;
}

/** Keeps only digits; returns null for empty input. */
export function parseAmountInput(text: string): number | null {
  const digits = text.replace(/\D+/g, '');
  return digits ? Number(digits) : null;
}

export function validateProfileForm(categories: string[], value: number | null): FormErrors {
  const errors: FormErrors = {};
  if (categories.length === 0) errors.categories = uz.profile.errors.categoriesRequired;
  else if (categories.length > PROFILE_LIMITS.maxCategories) errors.categories = uz.profile.errors.categoriesTooMany;
  if (value === null || value <= 0) errors.maxContractValue = uz.profile.errors.valueRequired;
  else if (value > PROFILE_LIMITS.maxContractValue) errors.maxContractValue = uz.profile.errors.valueTooLarge;
  return errors;
}

export function ProfileForm({ reference, initial, onSave, onClear }: ProfileFormProps) {
  const defaultCategories = initial?.categories ?? (reference.defaults.category ? [reference.defaults.category] : []);
  const [categoryIds, setCategoryIds] = useState<string[]>(defaultCategories);
  const [regionKeys, setRegionKeys] = useState<string[]>(initial?.regions ?? []);
  const [valueText, setValueText] = useState(initial ? formatAmount(initial.maxContractValue) : '');
  const [submitted, setSubmitted] = useState(false);

  const value = parseAmountInput(valueText);
  const errors = validateProfileForm(categoryIds, value);
  const showErrors = submitted ? errors : {};

  // Options come from the API; drop stored ids the backend no longer offers.
  const selectedCategories = useMemo(() => reference.categories.filter((c) => categoryIds.includes(c.id)), [reference.categories, categoryIds]);
  const selectedRegions = useMemo(() => reference.regions.filter((r) => regionKeys.includes(r.key)), [reference.regions, regionKeys]);

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setSubmitted(true);
    if (Object.keys(errors).length > 0 || value === null) return;
    onSave({
      categories: selectedCategories.map((c) => c.id),
      regions: selectedRegions.map((r) => r.key),
      maxContractValue: value,
    });
  }

  function handleClear() {
    setCategoryIds([]);
    setRegionKeys([]);
    setValueText('');
    setSubmitted(false);
    onClear();
  }

  return (
    <Stack component="form" spacing={2.5} noValidate onSubmit={handleSubmit}>
      <Autocomplete<CategoryRef, true>
        multiple
        options={reference.categories}
        value={selectedCategories}
        onChange={(_, next) => setCategoryIds(next.map((c) => c.id))}
        getOptionLabel={(c) => c.labelUz}
        isOptionEqualToValue={(a, b) => a.id === b.id}
        renderInput={(params) => (
          <TextField
            {...params}
            label={uz.profile.categories}
            required
            error={Boolean(showErrors.categories)}
            helperText={showErrors.categories ?? uz.profile.categoriesHelp}
          />
        )}
      />

      <Autocomplete<RegionRef, true>
        multiple
        options={reference.regions}
        value={selectedRegions}
        onChange={(_, next) => setRegionKeys(next.map((r) => r.key))}
        getOptionLabel={(r) => r.nameUz}
        isOptionEqualToValue={(a, b) => a.key === b.key}
        renderInput={(params) => <TextField {...params} label={uz.profile.regions} helperText={uz.profile.regionsHelp} />}
      />

      <TextField
        label={uz.profile.maxContractValue}
        required
        value={valueText}
        onChange={(e) => {
          const parsed = parseAmountInput(e.target.value);
          setValueText(parsed === null ? '' : formatAmount(parsed));
        }}
        error={Boolean(showErrors.maxContractValue)}
        helperText={showErrors.maxContractValue ?? uz.profile.maxContractValueHelp}
        slotProps={{
          htmlInput: { inputMode: 'numeric', autoComplete: 'off' },
          input: { endAdornment: <InputAdornment position="end">{uz.common.currencySom}</InputAdornment> },
        }}
      />

      <Stack direction="row" spacing={1.5}>
        <Button type="submit" variant="contained" size="large" sx={{ flexGrow: 1 }}>
          {uz.profile.save}
        </Button>
        <Button type="button" variant="outlined" size="large" onClick={handleClear}>
          {uz.profile.clear}
        </Button>
      </Stack>
    </Stack>
  );
}
