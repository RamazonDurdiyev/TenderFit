import type { Metadata } from 'next';
import { Suspense } from 'react';

import { VerdictScreen } from '@/features/verdict/verdict-screen';
import { uz } from '@/i18n/uz';

export const metadata: Metadata = { title: uz.lot.verdictTitle };

async function VerdictRoute({ params }: { params: PageProps<'/lots/[ref]'>['params'] }) {
  const { ref } = await params;
  return <VerdictScreen lotRef={decodeURIComponent(ref)} />;
}

/** `params` is request data: read it inside Suspense so the shell can prerender. */
export default function LotVerdictPage({ params }: PageProps<'/lots/[ref]'>) {
  return (
    <Suspense>
      <VerdictRoute params={params} />
    </Suspense>
  );
}
