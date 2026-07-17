import Typography from '@mui/material/Typography'
import Button from '@mui/material/Button'
import { Link as RouterLink } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import Box from '../components/Box'
import BlockIcon from '@mui/icons-material/Block'
import HomeIcon from '@mui/icons-material/Home'

export default function ForbiddenPage() {
  const { t } = useTranslation()
  return (
    <Box
      display="flex"
      flexDirection="column"
      alignItems="center"
      justifyContent="center"
      textAlign="center"
      minHeight="60vh"
      gap={1}
    >
      <BlockIcon sx={{ fontSize: 72, color: 'text.disabled', mb: 1 }} />
      <Typography variant="h2" sx={{ fontWeight: 700, color: 'text.disabled' }}>
        {t('misc.forbidden.code')}
      </Typography>
      <Typography variant="h5" gutterBottom>
        {t('misc.forbidden.title')}
      </Typography>
      <Typography color="text.secondary" sx={{ mb: 3, maxWidth: 400 }}>
        {t('misc.forbidden.message')}
      </Typography>
      <Button component={RouterLink} to="/" variant="contained" startIcon={<HomeIcon />}>
        {t('misc.goHome')}
      </Button>
    </Box>
  )
}
