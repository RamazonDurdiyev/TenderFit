/**
 * Public runtime configuration. `NEXT_PUBLIC_*` values are inlined at build time.
 */

const DEFAULT_API_BASE_URL = 'http://localhost:4000/api';

export const env = {
  apiBaseUrl: (process.env.NEXT_PUBLIC_API_BASE_URL ?? DEFAULT_API_BASE_URL).replace(/\/+$/, ''),
  apiTimeoutMs: 15_000,
} as const;
