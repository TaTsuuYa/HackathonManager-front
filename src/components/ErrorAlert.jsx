import Alert from '@mui/material/Alert'
import { useTranslation } from 'react-i18next'

export default function ErrorAlert({ error, sx }) {
  const { t } = useTranslation()
  if (!error) return null
  const message = typeof error === 'string' ? error : error.message || t('common.somethingWentWrong')
  return (
    <Alert severity="error" sx={sx}>
      {message}
    </Alert>
  )
}
