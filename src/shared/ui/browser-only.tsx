'use client';

import { type ReactNode, Suspense, use } from 'react';
import { browser } from 'react-dom';

function BrowserGate({ reason, children }: { reason: string; children: ReactNode }) {
  use(browser(reason));
  return children;
}

/**
 * Renders `children` only in the browser; the server (and prerender) emits
 * `fallback`. Used for screens that depend on the profile in localStorage, so
 * the first browser render never mismatches server HTML.
 */
export function BrowserOnly({ fallback, reason, children }: { fallback: ReactNode; reason: string; children: ReactNode }) {
  return (
    <Suspense fallback={fallback}>
      <BrowserGate reason={reason}>{children}</BrowserGate>
    </Suspense>
  );
}
