import { useState } from 'react'
import Box from '../../components/Box'
import Typography from '@mui/material/Typography'
import TextField from '@mui/material/TextField'
import Button from '@mui/material/Button'
import LockResetIcon from '@mui/icons-material/LockReset'
import { useAuth } from '../../context/AuthContext'
import { changePassword } from '../../api/auth'
import { required } from '../../utils/validators'
import ErrorAlert from '../../components/ErrorAlert'
import { useSnackbar } from '../../context/SnackbarContext'

const emptyForm = { currentPassword: '', newPassword: '', confirmPassword: '' }

export default function AccountPage() {
  const { user } = useAuth()
  const { showSuccess } = useSnackbar()
  const [form, setForm] = useState(emptyForm)
  const [fieldErrors, setFieldErrors] = useState({})
  const [error, setError] = useState(null)
  const [submitting, setSubmitting] = useState(false)

  function handleChange(e) {
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }))
  }

  function validate() {
    const errors = {}
    const currentError = required(form.currentPassword)
    if (currentError) errors.currentPassword = currentError
    const newError = required(form.newPassword)
    if (newError) errors.newPassword = newError
    if (form.newPassword !== form.confirmPassword) errors.confirmPassword = 'Passwords do not match.'
    setFieldErrors(errors)
    return Object.keys(errors).length === 0
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setError(null)
    if (!validate()) return
    setSubmitting(true)
    try {
      await changePassword(form.currentPassword, form.newPassword)
      setForm(emptyForm)
      showSuccess('Password changed successfully.')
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
        Account
      </Typography>
      <Typography color="text.secondary" sx={{ mb: 3 }}>
        {user.displayName} ({user.username}) — {user.role}
      </Typography>

      <Typography variant="h6" gutterBottom>
        Change password
      </Typography>
      <ErrorAlert error={error} sx={{ mb: 2 }} />
      <Box component="form" onSubmit={handleSubmit} display="flex" flexDirection="column" gap={2}>
        <TextField
          label="Current password"
          name="currentPassword"
          type="password"
          value={form.currentPassword}
          onChange={handleChange}
          error={!!fieldErrors.currentPassword}
          helperText={fieldErrors.currentPassword}
          required
        />
        <TextField
          label="New password"
          name="newPassword"
          type="password"
          value={form.newPassword}
          onChange={handleChange}
          error={!!fieldErrors.newPassword}
          helperText={fieldErrors.newPassword}
          required
        />
        <TextField
          label="Confirm new password"
          name="confirmPassword"
          type="password"
          value={form.confirmPassword}
          onChange={handleChange}
          error={!!fieldErrors.confirmPassword}
          helperText={fieldErrors.confirmPassword}
          required
        />
        <Button type="submit" variant="contained" disabled={submitting} startIcon={<LockResetIcon />}>
          Change password
        </Button>
      </Box>
    </Box>
  )
}
