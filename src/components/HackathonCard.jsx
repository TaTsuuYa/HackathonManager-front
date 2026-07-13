import { Link as RouterLink } from 'react-router-dom'
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import CardActions from '@mui/material/CardActions'
import Typography from '@mui/material/Typography'
import Button from '@mui/material/Button'
import Chip from '@mui/material/Chip'
import Box from './Box'
import { HackathonStatusLabels, HackathonStatusColors } from '../utils/enums'

export default function HackathonCard({ hackathon }) {
  return (
    <Card>
      <CardContent>
        <Box display="flex" justifyContent="space-between" alignItems="start" gap={1}>
          <Typography variant="h6">{hackathon.theme}</Typography>
          <Chip
            size="small"
            label={HackathonStatusLabels[hackathon.status]}
            color={HackathonStatusColors[hackathon.status]}
          />
        </Box>
        <Typography variant="body2" color="text.secondary">
          {new Date(hackathon.startDate).toLocaleDateString()} — {new Date(hackathon.endDate).toLocaleDateString()}
        </Typography>
      </CardContent>
      <CardActions>
        <Button component={RouterLink} to={`/hackathons/${hackathon.id}`} size="small">
          View details
        </Button>
      </CardActions>
    </Card>
  )
}
