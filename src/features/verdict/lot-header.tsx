import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

import { uz } from '@/i18n/uz';
import type { LotSummary, Meta } from '@/shared/api/contracts';
import { formatDateTime, formatMoney, formatRegion, formatTimeLeft } from '@/shared/lib/format';
import { DataAsOf } from '@/shared/ui/data-as-of';
import { ExternalLink } from '@/shared/ui/source-links';

/** Lot facts as received from the API, with a link to the official lot page. */
export function LotHeader({ lot, meta }: { lot: LotSummary; meta: Meta }) {
  return (
    <Stack spacing={1}>
      <Typography variant="h2" component="h1" sx={{ wordBreak: 'break-word' }}>
        {lot.title}
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ wordBreak: 'break-word' }}>
        {uz.lots.buyer}: {lot.customer.name}
      </Typography>
      <Stack direction="row" useFlexGap sx={{ flexWrap: 'wrap', columnGap: 2, rowGap: 0.5 }}>
        <Typography variant="body2">
          {uz.lots.budget}: <strong>{formatMoney(lot.budget)}</strong>
        </Typography>
        <Typography variant="body2">
          {uz.lots.timeLeft}: <strong>{formatTimeLeft(lot.timeLeft)}</strong> ({formatDateTime(lot.endAt)})
        </Typography>
        <Typography variant="body2">{formatRegion(lot)}</Typography>
      </Stack>
      <Stack direction="row" useFlexGap sx={{ flexWrap: 'wrap', columnGap: 2, alignItems: 'center' }}>
        <Typography variant="body2">
          <ExternalLink href={lot.sourceUrl}>
            {uz.common.lotPage} №{lot.displayNo}
          </ExternalLink>
        </Typography>
        <DataAsOf meta={meta} />
      </Stack>
    </Stack>
  );
}
