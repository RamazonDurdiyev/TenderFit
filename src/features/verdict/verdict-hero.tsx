import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Divider from '@mui/material/Divider';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

import { uz } from '@/i18n/uz';
import type { VerdictResponse } from '@/shared/api/contracts';
import { VerdictBadge } from '@/shared/ui/verdict-badge';

import { LotHeader } from './lot-header';

export function VerdictHero({ data }: { data: VerdictResponse }) {
  return (
    <Card>
      <CardContent sx={{ p: { xs: 2, sm: 3 } }}>
        <Stack spacing={1} sx={{ alignItems: 'flex-start' }}>
          <Typography variant="overline" color="text.secondary">
            {uz.lot.verdictTitle}
          </Typography>
          <VerdictBadge verdict={data.verdict} size="large" />
          <Typography variant="body1">{uz.verdictHint[data.verdict]}</Typography>
        </Stack>
        <Divider sx={{ my: 2 }} />
        <LotHeader lot={data.lot} meta={data.meta} />
      </CardContent>
    </Card>
  );
}
