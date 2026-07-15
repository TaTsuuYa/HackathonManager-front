import Typography from '@mui/material/Typography'
import Button from '@mui/material/Button'
import { Link as RouterLink } from 'react-router-dom'
import { useTranslation } from 'react-i18next'

export default function NotFoundPage() {
  const { t } = useTranslation()
  return (
    <div>
      <Typography variant="h4" gutterBottom>
        {t('misc.notFound.title')}
      </Typography>
      <Button component={RouterLink} to="/" variant="contained">
        {t('misc.goHome')}
      </Button>
    </div>
  )
}
