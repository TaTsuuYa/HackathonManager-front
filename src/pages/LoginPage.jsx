import { useState } from 'react'
import { useNavigate, useLocation, Link as RouterLink } from 'react-router-dom'
import { Trans, useTranslation } from 'react-i18next'
import Box from '../components/Box'
import TextField from '@mui/material/TextField'
import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'
import Link from '@mui/material/Link'
import LoginIcon from '@mui/icons-material/Login'
import { useAuth } from '../context/AuthContext'
import ErrorAlert from '../components/ErrorAlert'

export default function LoginPage() {
  const { t } = useTranslation()
  const { login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [form, setForm] = useState({ username: '', password: '' })
  const [error, setError] = useState(null)
  const [submitting, setSubmitting] = useState(false)

  function handleChange(e) {
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }))
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setError(null)
    setSubmitting(true)
    try {
      await login(form.username, form.password)
      navigate(location.state?.from?.pathname || '/', { replace: true })
    } catch (err) {
      setError(err)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <Box maxWidth={400} mx="auto">
      <Typography variant="h4" gutterBottom>
        {t('auth.login.title')}
      </Typography>
      <ErrorAlert error={error} sx={{ mb: 2 }} />
      <Box component="form" onSubmit={handleSubmit} display="flex" flexDirection="column" gap={2}>
        <TextField
          label={t('auth.login.username')}
          name="username"
          value={form.username}
          onChange={handleChange}
          required
          autoFocus
        />
        <TextField
          label={t('auth.login.password')}
          name="password"
          type="password"
          value={form.password}
          onChange={handleChange}
          required
        />
        <Button type="submit" variant="contained" disabled={submitting} startIcon={<LoginIcon />}>
          {t('auth.login.submit')}
        </Button>
      </Box>
      <Typography sx={{ mt: 2 }}>
        <Trans
          i18nKey="auth.login.noAccountPrompt"
          components={{ registerLink: <Link component={RouterLink} to="/register" /> }}
        />
      </Typography>
    </Box>
  )
}
