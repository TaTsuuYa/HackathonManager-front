import { useState } from 'react'
import { useNavigate, Link as RouterLink } from 'react-router-dom'
import { Trans, useTranslation } from 'react-i18next'
import Box from '../components/Box'
import TextField from '@mui/material/TextField'
import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'
import Link from '@mui/material/Link'
import PersonAddAlt1Icon from '@mui/icons-material/PersonAddAlt1'
import { useAuth } from '../context/AuthContext'
import ErrorAlert from '../components/ErrorAlert'
import { required } from '../utils/validators'
import { useSnackbar } from '../context/SnackbarContext'

export default function RegisterPage() {
  const { t } = useTranslation()
  const { register } = useAuth()
  const { showSuccess } = useSnackbar()
  const navigate = useNavigate()
  const [form, setForm] = useState({ username: '', displayName: '', password: '', confirmPassword: '' })
  const [fieldErrors, setFieldErrors] = useState({})
  const [error, setError] = useState(null)
  const [submitting, setSubmitting] = useState(false)

  function handleChange(e) {
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }))
  }

  function validate() {
    const errors = {}
    const usernameError = required(form.username)
    if (usernameError) errors.username = usernameError
    const displayNameError = required(form.displayName)
    if (displayNameError) errors.displayName = displayNameError
    const passwordError = required(form.password)
    if (passwordError) errors.password = passwordError
    if (form.password !== form.confirmPassword) errors.confirmPassword = t('auth.register.passwordsDoNotMatch')
    setFieldErrors(errors)
    return Object.keys(errors).length === 0
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setError(null)
    if (!validate()) return
    setSubmitting(true)
    try {
      await register(form.username, form.displayName, form.password)
      showSuccess(t('auth.register.welcome', { displayName: form.displayName }))
      navigate('/', { replace: true })
    } catch (err) {
      setError(err)
      setFieldErrors(err.fieldErrors || {})
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <Box maxWidth={400} mx="auto">
      <Typography variant="h4" gutterBottom>
        {t('auth.register.title')}
      </Typography>
      <ErrorAlert error={error} sx={{ mb: 2 }} />
      <Box component="form" onSubmit={handleSubmit} display="flex" flexDirection="column" gap={2}>
        <TextField
          label={t('auth.register.username')}
          name="username"
          value={form.username}
          onChange={handleChange}
          error={!!fieldErrors.username}
          helperText={fieldErrors.username}
          required
          autoFocus
        />
        <TextField
          label={t('auth.register.displayName')}
          name="displayName"
          value={form.displayName}
          onChange={handleChange}
          error={!!fieldErrors.displayName}
          helperText={fieldErrors.displayName}
          required
        />
        <TextField
          label={t('auth.register.password')}
          name="password"
          type="password"
          value={form.password}
          onChange={handleChange}
          error={!!fieldErrors.password}
          helperText={fieldErrors.password || t('auth.register.passwordHint')}
          required
        />
        <TextField
          label={t('auth.register.confirmPassword')}
          name="confirmPassword"
          type="password"
          value={form.confirmPassword}
          onChange={handleChange}
          error={!!fieldErrors.confirmPassword}
          helperText={fieldErrors.confirmPassword}
          required
        />
        <Button type="submit" variant="contained" disabled={submitting} startIcon={<PersonAddAlt1Icon />}>
          {t('auth.register.submit')}
        </Button>
      </Box>
      <Typography sx={{ mt: 2 }}>
        <Trans
          i18nKey="auth.register.alreadyHaveAccountPrompt"
          components={{ loginLink: <Link component={RouterLink} to="/login" /> }}
        />
      </Typography>
    </Box>
  )
}
