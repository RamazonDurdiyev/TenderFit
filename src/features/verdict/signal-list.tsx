import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Chip from '@mui/material/Chip';
import Divider from '@mui/material/Divider';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { Fragment } from 'react';

import { uz } from '@/i18n/uz';
import type { CompetitionLevel, Signal } from '@/shared/api/contracts';
import { SignalStatusChip } from '@/shared/ui/signal-status-chip';
import { SourceLinks } from '@/shared/ui/source-links';

/**
 * One row per signal, rendered exactly as the API sends it. The client adds
 * only titles and labels; it never derives numbers or percentages.
 */
export function SignalRow({ signal, competitionLevel }: { signal: Signal; competitionLevel: CompetitionLevel | null }) {
  return (
    <Stack spacing={0.75} component="li" sx={{ listStyle: 'none' }} data-signal={signal.key}>
      <Stack direction="row" spacing={1} useFlexGap sx={{ alignItems: 'center', flexWrap: 'wrap' }}>
        <Typography variant="h3" component="h3">
          {uz.signalTitle[signal.key]}
        </Typography>
        <SignalStatusChip status={signal.status} />
        {signal.key === 'competition' && competitionLevel && (
          <Chip size="small" variant="outlined" label={`${uz.competition.label}: ${uz.competition[competitionLevel]}`} />
        )}
        {signal.sampleSize !== null && (
          <Typography variant="caption" color="text.secondary">
            {uz.common.sampleSize(signal.sampleSize)}
          </Typography>
        )}
      </Stack>

      <Typography variant="body2">{signal.reasonUz}</Typography>

      {signal.evidence.facts.length > 0 && (
        <Box component="dl" sx={{ m: 0, display: 'grid', gridTemplateColumns: 'auto 1fr', columnGap: 1.5, rowGap: 0.25 }}>
          {signal.evidence.facts.map((fact) => (
            <Fragment key={fact.labelUz}>
              <Typography component="dt" variant="caption" color="text.secondary">
                {fact.labelUz}
              </Typography>
              <Typography component="dd" variant="caption" sx={{ m: 0, wordBreak: 'break-word' }}>
                {fact.value}
              </Typography>
            </Fragment>
          ))}
        </Box>
      )}

      <SourceLinks sources={signal.evidence.sources} />
    </Stack>
  );
}

export function SignalList({ signals, competitionLevel }: { signals: Signal[]; competitionLevel: CompetitionLevel | null }) {
  return (
    <Card>
      <CardContent sx={{ p: { xs: 2, sm: 3 } }}>
        <Typography variant="h2" gutterBottom>
          {uz.lot.signalsTitle}
        </Typography>
        <Stack component="ul" spacing={2} divider={<Divider flexItem />} sx={{ p: 0, m: 0 }}>
          {signals.map((signal) => (
            <SignalRow key={signal.key} signal={signal} competitionLevel={competitionLevel} />
          ))}
        </Stack>
      </CardContent>
    </Card>
  );
}
