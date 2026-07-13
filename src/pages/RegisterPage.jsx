import { useState } from 'react'
import { useNavigate, Link as RouterLink } from 'react-router-dom'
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
    if (form.password !== form.confirmPassword) errors.confirmPassword = 'Passwords do not match.'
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
      showSuccess(`Welcome, ${form.displayName}!`)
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
        Register
      </Typography>
      <ErrorAlert error={error} sx={{ mb: 2 }} />
      <Box component="form" onSubmit={handleSubmit} display="flex" flexDirection="column" gap={2}>
        <TextField
          label="Username"
          name="username"
          value={form.username}
          onChange={handleChange}
          error={!!fieldErrors.username}
          helperText={fieldErrors.username}
          required
          autoFocus
        />
        <TextField
          label="Display name"
          name="displayName"
          value={form.displayName}
          onChange={handleChange}
          error={!!fieldErrors.displayName}
          helperText={fieldErrors.displayName}
          required
        />
        <TextField
          label="Password"
          name="password"
          type="password"
          value={form.password}
          onChange={handleChange}
          error={!!fieldErrors.password}
          helperText={fieldErrors.password || 'At least one uppercase, lowercase, digit, and symbol.'}
          required
        />
        <TextField
          label="Confirm password"
          name="confirmPassword"
          type="password"
          value={form.confirmPassword}
          onChange={handleChange}
          error={!!fieldErrors.confirmPassword}
          helperText={fieldErrors.confirmPassword}
          required
        />
        <Button type="submit" variant="contained" disabled={submitting} startIcon={<PersonAddAlt1Icon />}>
          Register
        </Button>
      </Box>
      <Typography sx={{ mt: 2 }}>
        Already have an account? <Link component={RouterLink} to="/login">Login</Link>
      </Typography>
    </Box>
  )
}
