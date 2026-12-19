import { ThemeProvider } from '@mui/material/styles';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render } from '@testing-library/react';
import type { ReactElement } from 'react';
import { vi } from 'vitest';

import { theme } from '@/theme/theme';

/** Renders with the app's providers; queries never retry in tests. */
export function renderWithProviders(ui: ReactElement) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <ThemeProvider theme={theme}>
      <QueryClientProvider client={client}>{ui}</QueryClientProvider>
    </ThemeProvider>,
  );
}

type Route = { method?: 'GET' | 'POST'; path: string; status?: number; body: unknown };

/** Fake backend: matches requests by method and path (query string ignored). */
export function mockApi(routes: Route[]) {
  return vi.spyOn(globalThis, 'fetch').mockImplementation(async (input, init) => {
    const url = new URL(String(input));
    const method = (init?.method ?? 'GET') as Route['method'];
    const route = routes.find((r) => (r.method ?? 'GET') === method && url.pathname === `/api${r.path}`);
    if (!route) throw new TypeError(`Unmocked request: ${method} ${url.pathname}`);
    return new Response(JSON.stringify(route.body), { status: route.status ?? 200, headers: { 'Content-Type': 'application/json' } });
  });
}
