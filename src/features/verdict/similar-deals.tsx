import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Divider from '@mui/material/Divider';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

import { uz } from '@/i18n/uz';
import type { DealSummary, VerdictResponse } from '@/shared/api/contracts';
import { formatDate, formatMoney } from '@/shared/lib/format';
import { ExternalLink } from '@/shared/ui/source-links';

function DealRow({ deal }: { deal: DealSummary }) {
  return (
    <Stack spacing={0.5} component="li" sx={{ listStyle: 'none' }}>
      <Typography variant="body2" sx={{ fontWeight: 600, wordBreak: 'break-word' }}>
        {deal.title}
      </Typography>
      <Typography variant="caption" color="text.secondary" sx={{ wordBreak: 'break-word' }}>
        {uz.lot.dealBuyer}: {deal.customerName}
        {deal.providerName && ` · ${uz.lot.dealWinner}: ${deal.providerName}`}
      </Typography>
      <Stack direction="row" useFlexGap sx={{ flexWrap: 'wrap', columnGap: 1.5, rowGap: 0.25, alignItems: 'center' }}>
        {deal.startCost && (
          <Typography variant="caption">
            {uz.lot.dealStartCost}: {formatMoney(deal.startCost)}
          </Typography>
        )}
        {deal.dealCost && (
          <Typography variant="caption">
            {uz.lot.dealCost}: {formatMoney(deal.dealCost)}
          </Typography>
        )}
        {deal.participantsCount !== null && <Typography variant="caption">{uz.lot.dealParticipants(deal.participantsCount)}</Typography>}
        <Typography variant="caption">{formatDate(deal.dealAt)}</Typography>
        <Typography variant="caption">
          <ExternalLink href={deal.sourceUrl}>{uz.common.lotPage}</ExternalLink>
        </Typography>
      </Stack>
    </Stack>
  );
}

export function SimilarDeals({ similarDeals }: { similarDeals: VerdictResponse['similarDeals'] }) {
  return (
    <Card>
      <CardContent sx={{ p: { xs: 2, sm: 3 } }}>
        <Typography variant="h2" gutterBottom>
          {uz.lot.similarDealsTitle(similarDeals.total, similarDeals.windowMonths)}
        </Typography>
        {similarDeals.items.length === 0 ? (
          <Typography variant="body2" color="text.secondary">
            {uz.lot.similarDealsEmpty}
          </Typography>
        ) : (
          <Stack component="ul" spacing={1.5} divider={<Divider flexItem />} sx={{ p: 0, m: 0 }}>
            {similarDeals.items.map((deal) => (
              <DealRow key={deal.id} deal={deal} />
            ))}
          </Stack>
        )}
      </CardContent>
    </Card>
  );
}
