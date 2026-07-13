import Box from './Box'
import CircularProgress from '@mui/material/CircularProgress'

export default function LoadingSpinner() {
  return (
    <Box display="flex" justifyContent="center" alignItems="center" py={6}>
      <CircularProgress />
    </Box>
  )
}
