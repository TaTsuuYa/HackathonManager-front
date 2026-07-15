import { Link as RouterLink } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import CardActions from '@mui/material/CardActions'
import Typography from '@mui/material/Typography'
import Button from '@mui/material/Button'
import Chip from '@mui/material/Chip'
import Box from './Box'
import { HackathonStatusColors } from '../utils/enums'
import { formatDate } from '../utils/formatDate'

export default function HackathonCard({ hackathon }) {
  const { t, i18n } = useTranslation()
  return (
    <Card>
      <CardContent>
        <Box display="flex" justifyContent="space-between" alignItems="start" gap={1}>
          <Typography variant="h6">{hackathon.theme}</Typography>
          <Chip
            size="small"
            label={t(`enums.hackathonStatus.${hackathon.status}`)}
            color={HackathonStatusColors[hackathon.status]}
          />
        </Box>
        <Typography variant="body2" color="text.secondary">
          {formatDate(hackathon.startDate, i18n.language)} — {formatDate(hackathon.endDate, i18n.language)}
        </Typography>
      </CardContent>
      <CardActions>
        <Button component={RouterLink} to={`/hackathons/${hackathon.id}`} size="small">
          {t('hackathons.card.viewDetails')}
        </Button>
      </CardActions>
    </Card>
  )
}
