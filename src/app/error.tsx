'use client';

import { ErrorState } from '@/shared/ui/state-views';

/** Last-resort boundary for unexpected render errors. `retry` re-fetches and re-renders the segment. */
export default function RouteError({ error, retry }: { error: Error & { digest?: string }; retry: () => void }) {
  return <ErrorState error={error} onRetry={retry} />;
}
