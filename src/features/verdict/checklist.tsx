import CheckBoxOutlineBlankIcon from '@mui/icons-material/CheckBoxOutlineBlank';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import Typography from '@mui/material/Typography';

import { uz } from '@/i18n/uz';
import type { ChecklistItem } from '@/shared/api/contracts';

/** General preparation list; explicitly labelled as not lot-specific. */
export function Checklist({ items }: { items: ChecklistItem[] }) {
  if (items.length === 0) return null;
  return (
    <Card>
      <CardContent sx={{ p: { xs: 2, sm: 3 } }}>
        <Typography variant="h2">{uz.lot.checklistTitle}</Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
          {uz.lot.checklistNote}
        </Typography>
        <List dense disablePadding sx={{ mt: 1 }}>
          {items.map((item) => (
            <ListItem key={item.key} disableGutters>
              <ListItemIcon sx={{ minWidth: 32 }}>
                <CheckBoxOutlineBlankIcon fontSize="small" aria-hidden />
              </ListItemIcon>
              <ListItemText primary={item.textUz} />
            </ListItem>
          ))}
        </List>
      </CardContent>
    </Card>
  );
}
