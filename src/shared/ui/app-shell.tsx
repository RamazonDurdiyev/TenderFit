'use client';

import AppBar from '@mui/material/AppBar';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Container from '@mui/material/Container';
import Toolbar from '@mui/material/Toolbar';
import Typography from '@mui/material/Typography';
import NextLink from 'next/link';
import type { ReactNode } from 'react';

import { uz } from '@/i18n/uz';

export function AppShell({ children }: { children: ReactNode }) {
  return (
    <Box sx={{ minHeight: '100dvh', display: 'flex', flexDirection: 'column' }}>
      <AppBar position="sticky" color="primary" elevation={0}>
        <Toolbar sx={{ gap: 1 }}>
          <Typography component={NextLink} href="/lots" variant="h6" sx={{ color: 'inherit', textDecoration: 'none', fontWeight: 800, flexGrow: 1 }}>
            {uz.app.name}
          </Typography>
          <Button component={NextLink} href="/lots" color="inherit">
            {uz.nav.lots}
          </Button>
          <Button component={NextLink} href="/profile" color="inherit">
            {uz.nav.profile}
          </Button>
        </Toolbar>
      </AppBar>

      <Container component="main" maxWidth="md" sx={{ flexGrow: 1, py: { xs: 2, sm: 3 }, px: { xs: 1.5, sm: 3 } }}>
        {children}
      </Container>

      <Box component="footer" sx={{ borderTop: 1, borderColor: 'divider', bgcolor: 'background.paper', py: 2, px: 2, textAlign: 'center' }}>
        <Typography variant="body2" sx={{ fontWeight: 600 }}>
          {uz.app.disclaimer}
        </Typography>
      </Box>
    </Box>
  );
}
