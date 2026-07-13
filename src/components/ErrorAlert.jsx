import Alert from '@mui/material/Alert'

export default function ErrorAlert({ error, sx }) {
  if (!error) return null
  const message = typeof error === 'string' ? error : error.message || 'Something went wrong.'
  return (
    <Alert severity="error" sx={sx}>
      {message}
    </Alert>
  )
}
