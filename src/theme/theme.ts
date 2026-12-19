'use client';

import { createTheme } from '@mui/material/styles';

import type { SignalStatus, VerdictValue } from '@/shared/api/contracts';

export const theme = createTheme({
  cssVariables: true,
  palette: {
    mode: 'light',
    primary: { main: '#1f4e79' },
    success: { main: '#2e7d32' },
    warning: { main: '#b26a00' },
    error: { main: '#c62828' },
    background: { default: '#f6f7f9' },
  },
  shape: { borderRadius: 10 },
  typography: {
    fontFamily: 'system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
    h1: { fontSize: '1.75rem', fontWeight: 700 },
    h2: { fontSize: '1.25rem', fontWeight: 700 },
    h3: { fontSize: '1.05rem', fontWeight: 600 },
  },
  components: {
    MuiButton: { defaultProps: { disableElevation: true }, styleOverrides: { root: { minHeight: 44, textTransform: 'none' } } },
    MuiCard: { defaultProps: { variant: 'outlined' } },
  },
});

/** Palette slot per verdict. Colour is never the only carrier: labels and icons always accompany it. */
export const verdictColor: Record<VerdictValue, 'success' | 'warning' | 'error'> = {
  KIR: 'success',
  EHTIYOT_BOL: 'warning',
  KIRMA: 'error',
};

export const signalColor: Record<SignalStatus, 'success' | 'warning' | 'error' | 'default'> = {
  GOOD: 'success',
  WARN: 'warning',
  BLOCK: 'error',
  UNKNOWN: 'default',
};
