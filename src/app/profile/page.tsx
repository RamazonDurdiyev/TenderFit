import type { Metadata } from 'next';

import { ProfileScreen } from '@/features/profile/profile-screen';
import { uz } from '@/i18n/uz';

export const metadata: Metadata = { title: uz.profile.title };

export default function ProfilePage() {
  return <ProfileScreen />;
}
