import Typography from '@mui/material/Typography'
import Button from '@mui/material/Button'
import { Link as RouterLink } from 'react-router-dom'

export default function NotFoundPage() {
  return (
    <div>
      <Typography variant="h4" gutterBottom>
        Page not found
      </Typography>
      <Button component={RouterLink} to="/" variant="contained">
        Go home
      </Button>
    </div>
  )
}
