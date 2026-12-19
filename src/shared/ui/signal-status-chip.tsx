import BlockIcon from '@mui/icons-material/Block';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import HelpOutlineIcon from '@mui/icons-material/HelpOutlineOutlined';
import ReportProblemIcon from '@mui/icons-material/ReportProblem';
import Chip from '@mui/material/Chip';

import { uz } from '@/i18n/uz';
import type { SignalStatus } from '@/shared/api/contracts';
import { signalColor } from '@/theme/theme';

const icons = {
  GOOD: <CheckCircleIcon />,
  WARN: <ReportProblemIcon />,
  BLOCK: <BlockIcon />,
  UNKNOWN: <HelpOutlineIcon />,
} satisfies Record<SignalStatus, React.ReactElement>;

export function SignalStatusChip({ status }: { status: SignalStatus }) {
  return (
    <Chip
      size="small"
      variant={status === 'UNKNOWN' ? 'outlined' : 'filled'}
      icon={icons[status]}
      label={uz.signalStatus[status]}
      color={signalColor[status]}
      data-status={status}
    />
  );
}
