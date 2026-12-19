'use client';

import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import NextLink from 'next/link';

import { uz } from '@/i18n/uz';

export default function NotFound() {
  return (
    <Stack spacing={2} sx={{ alignItems: 'center', py: 8, textAlign: 'center' }}>
      <Typography variant="h1">404</Typography>
      <Typography>{uz.errors.pageNotFound}</Typography>
      <Button component={NextLink} href="/lots" variant="contained">
        {uz.common.back}
      </Button>
    </Stack>
  );
}
