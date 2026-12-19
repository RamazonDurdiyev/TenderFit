'use client';

import AccessTimeIcon from '@mui/icons-material/AccessTime';
import PlaceOutlinedIcon from '@mui/icons-material/PlaceOutlined';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import CardActionArea from '@mui/material/CardActionArea';
import CardContent from '@mui/material/CardContent';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import NextLink from 'next/link';

import { uz } from '@/i18n/uz';
import type { LotSummary, VerdictSummary } from '@/shared/api/contracts';
import { formatMoney, formatRegion, formatTimeLeft } from '@/shared/lib/format';
import { VerdictBadge } from '@/shared/ui/verdict-badge';

export function LotCard({ lot, verdict }: { lot: LotSummary; verdict: VerdictSummary | null }) {
  return (
    <Card component="article">
      <CardActionArea component={NextLink} href={`/lots/${lot.id}`}>
        <CardContent>
          <Stack direction="row" spacing={1.5} sx={{ justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <Typography
              variant="h3"
              component="h2"
              sx={{ display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden', wordBreak: 'break-word' }}
            >
              {lot.title}
            </Typography>
            {verdict && (
              <Box sx={{ flexShrink: 0 }}>
                <VerdictBadge verdict={verdict.verdict} />
              </Box>
            )}
          </Stack>

          <Typography variant="body2" color="text.secondary" sx={{ mt: 1, wordBreak: 'break-word' }}>
            {uz.lots.buyer}: {lot.customer.name}
          </Typography>

          <Stack direction="row" useFlexGap sx={{ flexWrap: 'wrap', columnGap: 2, rowGap: 0.5, mt: 1, alignItems: 'center' }}>
            <Typography variant="body2" sx={{ fontWeight: 700 }}>
              {formatMoney(lot.budget)}
            </Typography>
            <Typography variant="body2" sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.5 }}>
              <AccessTimeIcon sx={{ fontSize: 16 }} aria-hidden />
              {formatTimeLeft(lot.timeLeft)}
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.5 }}>
              <PlaceOutlinedIcon sx={{ fontSize: 16 }} aria-hidden />
              {formatRegion(lot)}
            </Typography>
          </Stack>
        </CardContent>
      </CardActionArea>
    </Card>
  );
}
