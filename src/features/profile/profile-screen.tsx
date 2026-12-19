'use client';

import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Skeleton from '@mui/material/Skeleton';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { useRouter } from 'next/navigation';

import { uz } from '@/i18n/uz';
import { useReference } from '@/shared/api/use-reference';
import { useProfile } from '@/shared/profile/use-profile';
import { BrowserOnly } from '@/shared/ui/browser-only';
import { ErrorState } from '@/shared/ui/state-views';

import { ProfileForm } from './profile-form';

function FormSkeleton() {
  return (
    <Stack spacing={2.5} aria-busy="true">
      <Skeleton variant="rounded" height={56} />
      <Skeleton variant="rounded" height={56} />
      <Skeleton variant="rounded" height={56} />
      <Skeleton variant="rounded" height={48} />
    </Stack>
  );
}

function ProfileContent() {
  const router = useRouter();
  const reference = useReference();
  const { profile, save, clear } = useProfile();

  if (reference.isPending) return <FormSkeleton />;
  if (reference.isError) return <ErrorState error={reference.error} onRetry={() => reference.refetch()} />;

  return (
    <ProfileForm
      reference={reference.data}
      initial={profile}
      onSave={(next) => {
        save(next);
        router.push('/lots');
      }}
      onClear={clear}
    />
  );
}

export function ProfileScreen() {
  return (
    <Card>
      <CardContent sx={{ p: { xs: 2, sm: 3 } }}>
        <Typography variant="h1" gutterBottom>
          {uz.profile.title}
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
          {uz.profile.intro}
        </Typography>
        <BrowserOnly fallback={<FormSkeleton />} reason="The profile is stored in localStorage.">
          <ProfileContent />
        </BrowserOnly>
      </CardContent>
    </Card>
  );
}
