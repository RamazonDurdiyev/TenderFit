import { AppRouterCacheProvider } from '@mui/material-nextjs/v16-appRouter';
import type { Metadata, Viewport } from 'next';

import { uz } from '@/i18n/uz';
import { AppProviders } from '@/shared/providers/app-providers';
import { AppShell } from '@/shared/ui/app-shell';

import './globals.css';

export const metadata: Metadata = {
  title: { default: uz.app.name, template: `%s · ${uz.app.name}` },
  description: uz.app.tagline,
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#1f4e79',
};

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="uz">
      <body>
        <AppRouterCacheProvider>
          <AppProviders>
            <AppShell>{children}</AppShell>
          </AppProviders>
        </AppRouterCacheProvider>
      </body>
    </html>
  );
}
