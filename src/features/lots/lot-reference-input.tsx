'use client';

import SearchIcon from '@mui/icons-material/Search';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import { useRouter } from 'next/navigation';
import { type FormEvent, useState } from 'react';

import { uz } from '@/i18n/uz';
import { parseLotReference } from '@/shared/lib/lot-reference';

/** "Paste a lot URL or number": validates locally, then opens the verdict screen. */
export function LotReferenceInput() {
  const router = useRouter();
  const [value, setValue] = useState('');
  const [invalid, setInvalid] = useState(false);

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const result = parseLotReference(value);
    if (!result.ok) {
      setInvalid(true);
      return;
    }
    router.push(`/lots/${result.ref}`);
  }

  return (
    <Stack component="form" direction="row" spacing={1} onSubmit={handleSubmit} noValidate sx={{ alignItems: 'flex-start' }}>
      <TextField
        fullWidth
        size="small"
        label={uz.lots.referenceLabel}
        placeholder={uz.lots.referencePlaceholder}
        value={value}
        onChange={(e) => {
          setValue(e.target.value);
          setInvalid(false);
        }}
        error={invalid}
        helperText={invalid ? uz.lots.referenceInvalid : ' '}
        slotProps={{ htmlInput: { autoComplete: 'off', spellCheck: false } }}
      />
      <Button type="submit" variant="contained" startIcon={<SearchIcon />} sx={{ flexShrink: 0, height: 40 }}>
        {uz.lots.referenceSubmit}
      </Button>
    </Stack>
  );
}
