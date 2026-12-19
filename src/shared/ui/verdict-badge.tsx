import BlockIcon from '@mui/icons-material/Block';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import ReportProblemIcon from '@mui/icons-material/ReportProblem';
import Chip from '@mui/material/Chip';

import { uz } from '@/i18n/uz';
import type { VerdictValue } from '@/shared/api/contracts';
import { verdictColor } from '@/theme/theme';

const icons = {
  KIR: <CheckCircleIcon />,
  EHTIYOT_BOL: <ReportProblemIcon />,
  KIRMA: <BlockIcon />,
} satisfies Record<VerdictValue, React.ReactElement>;

export interface VerdictBadgeProps {
  verdict: VerdictValue;
  size?: 'small' | 'large';
}

export function VerdictBadge({ verdict, size = 'small' }: VerdictBadgeProps) {
  const large = size === 'large';
  return (
    <Chip
      icon={icons[verdict]}
      label={uz.verdict[verdict]}
      color={verdictColor[verdict]}
      data-verdict={verdict}
      sx={
        large
          ? { height: 56, px: 1.5, fontSize: '1.5rem', fontWeight: 800, letterSpacing: 0.5, '& .MuiChip-icon': { fontSize: 32 } }
          : { fontWeight: 700 }
      }
    />
  );
}
