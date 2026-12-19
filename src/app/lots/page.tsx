import type { Metadata } from 'next';

import { LotsScreen } from '@/features/lots/lots-screen';
import { uz } from '@/i18n/uz';

export const metadata: Metadata = { title: uz.lots.title };

export default function LotsPage() {
  return <LotsScreen />;
}
