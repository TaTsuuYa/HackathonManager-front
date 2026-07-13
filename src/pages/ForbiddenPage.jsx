import Typography from '@mui/material/Typography'
import Button from '@mui/material/Button'
import { Link as RouterLink } from 'react-router-dom'

export default function ForbiddenPage() {
  return (
    <div>
      <Typography variant="h4" gutterBottom>
        403 — You don't have access to this page
      </Typography>
      <Button component={RouterLink} to="/" variant="contained">
        Go home
      </Button>
    </div>
  )
}
