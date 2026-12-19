'use client';

import OpenInNewIcon from '@mui/icons-material/OpenInNew';
import Button from '@mui/material/Button';
import Link from '@mui/material/Link';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { useState } from 'react';

import { uz } from '@/i18n/uz';
import type { SourceLink } from '@/shared/api/contracts';

export function ExternalLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link href={href} target="_blank" rel="noopener noreferrer" underline="hover" sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.5 }}>
      {children}
      <OpenInNewIcon sx={{ fontSize: 14 }} aria-hidden />
    </Link>
  );
}

/** Source links for a data claim; long lists collapse after `visible` items. */
export function SourceLinks({ sources, visible = 3 }: { sources: SourceLink[]; visible?: number }) {
  const [expanded, setExpanded] = useState(false);
  if (sources.length === 0) return null;
  const shown = expanded ? sources : sources.slice(0, visible);
  const hidden = sources.length - shown.length;

  return (
    <Stack direction="row" useFlexGap sx={{ flexWrap: 'wrap', alignItems: 'center', columnGap: 1.5, rowGap: 0.5 }}>
      <Typography variant="caption" color="text.secondary">
        {uz.common.sources}:
      </Typography>
      {shown.map((source) => (
        <Typography key={source.url} variant="caption">
          <ExternalLink href={source.url}>{source.labelUz}</ExternalLink>
        </Typography>
      ))}
      {hidden > 0 && (
        <Button size="small" onClick={() => setExpanded(true)} sx={{ minHeight: 0, p: 0 }}>
          {uz.common.moreSources(hidden)}
        </Button>
      )}
    </Stack>
  );
}
