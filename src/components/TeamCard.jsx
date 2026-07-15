import { Link as RouterLink } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import CardActions from '@mui/material/CardActions'
import Typography from '@mui/material/Typography'
import Button from '@mui/material/Button'
import Chip from '@mui/material/Chip'
import Box from './Box'
import GroupsIcon from '@mui/icons-material/Groups'

export default function TeamCard({ team }) {
  const { t } = useTranslation()
  return (
    <Card>
      <CardContent>
        <Typography variant="h6">{team.name}</Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 1.5 }}>
          {team.description}
        </Typography>
        <Box display="flex" justifyContent="space-between" alignItems="center">
          <Typography variant="body2">{t('teams.card.ledBy', { name: team.leaderDisplayName })}</Typography>
          <Chip size="small" icon={<GroupsIcon />} label={team.members?.length ?? 0} />
        </Box>
      </CardContent>
      <CardActions>
        <Button component={RouterLink} to={`/teams/${team.id}`} size="small">
          {t('teams.card.viewTeam')}
        </Button>
      </CardActions>
    </Card>
  )
}
