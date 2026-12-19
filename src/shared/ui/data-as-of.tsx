import Typography from '@mui/material/Typography';

import { uz } from '@/i18n/uz';
import type { Meta } from '@/shared/api/contracts';
import { formatDateTime } from '@/shared/lib/format';

/** States how fresh the data is. Shown wherever API data is displayed. */
export function DataAsOf({ meta }: { meta: Meta }) {
  return (
    <Typography variant="caption" color="text.secondary" component="p">
      {uz.app.dataAsOf(formatDateTime(meta.dataAsOf))}
    </Typography>
  );
}
