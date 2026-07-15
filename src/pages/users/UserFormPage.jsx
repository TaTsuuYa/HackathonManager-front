import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import Box from '../../components/Box'
import Typography from '@mui/material/Typography'
import TextField from '@mui/material/TextField'
import MenuItem from '@mui/material/MenuItem'
import Button from '@mui/material/Button'
import SaveIcon from '@mui/icons-material/Save'
import LockResetIcon from '@mui/icons-material/LockReset'
import { useUser } from '../../hooks/useUsers'
import { createUser, updateUser, resetPassword } from '../../api/users'
import { required } from '../../utils/validators'
import { RoleNames } from '../../utils/enums'
import LoadingSpinner from '../../components/LoadingSpinner'
import ErrorAlert from '../../components/ErrorAlert'
import { useSnackbar } from '../../context/SnackbarContext'

const emptyForm = { username: '', displayName: '', role: RoleNames.Participant, password: '' }

export default function UserFormPage() {
  const { t } = useTranslation()
  const { id } = useParams()
  const isEdit = !!id
  const navigate = useNavigate()
  const { data: existingUser, loading } = useUser(isEdit ? id : null)
  const { showSuccess, showError } = useSnackbar()

  const [form, setForm] = useState(emptyForm)
  const [newPassword, setNewPassword] = useState('')
  const [fieldErrors, setFieldErrors] = useState({})
  const [error, setError] = useState(null)
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    if (isEdit && existingUser) {
      setForm({
        username: existingUser.userName,
        displayName: existingUser.displayName,
        role: existingUser.role,
        password: '',
      })
    }
  }, [isEdit, existingUser])

  function handleChange(e) {
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }))
  }

  function validate() {
    const errors = {}
    if (!isEdit) {
      const usernameError = required(form.username)
      if (usernameError) errors.username = usernameError
      const passwordError = required(form.password)
      if (passwordError) errors.password = passwordError
    }
    const displayNameError = required(form.displayName)
    if (displayNameError) errors.displayName = displayNameError
    const roleError = required(form.role)
    if (roleError) errors.role = roleError
    setFieldErrors(errors)
    return Object.keys(errors).length === 0
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setError(null)
    if (!validate()) return
    setSubmitting(true)
    try {
      if (isEdit) {
        await updateUser(id, { displayName: form.displayName, role: form.role })
      } else {
        await createUser(form)
      }
      showSuccess(isEdit ? t('users.form.updated') : t('users.form.created'))
      navigate('/users')
    } catch (err) {
      setError(err)
      setFieldErrors(err.fieldErrors || {})
    } finally {
      setSubmitting(false)
    }
  }

  async function handleResetPassword() {
    if (!newPassword) {
      showError(t('users.form.enterNewPasswordFirst'))
      return
    }
    try {
      await resetPassword(id, newPassword)
      setNewPassword('')
      showSuccess(t('users.form.passwordResetSuccess'))
    } catch (err) {
      showError(err.message)
    }
  }

  if (isEdit && loading) return <LoadingSpinner />

  return (
    <Box maxWidth={500} mx="auto">
      <Typography variant="h4" gutterBottom>
        {isEdit ? t('users.form.editTitle') : t('users.form.newTitle')}
      </Typography>
      <ErrorAlert error={error} sx={{ mb: 2 }} />
      <Box component="form" onSubmit={handleSubmit} display="flex" flexDirection="column" gap={2}>
        <TextField
          label={t('users.form.username')}
          name="username"
          value={form.username}
          onChange={handleChange}
          error={!!fieldErrors.username}
          helperText={fieldErrors.username}
          disabled={isEdit}
          required={!isEdit}
        />
        <TextField
          label={t('users.form.displayName')}
          name="displayName"
          value={form.displayName}
          onChange={handleChange}
          error={!!fieldErrors.displayName}
          helperText={fieldErrors.displayName}
          required
        />
        <TextField
          select
          label={t('users.form.role')}
          name="role"
          value={form.role}
          onChange={handleChange}
          error={!!fieldErrors.role}
          helperText={fieldErrors.role}
          required
        >
          {Object.values(RoleNames).map((r) => (
            <MenuItem key={r} value={r}>
              {t(`enums.roles.${r}`)}
            </MenuItem>
          ))}
        </TextField>
        {!isEdit && (
          <TextField
            label={t('users.form.password')}
            name="password"
            type="password"
            value={form.password}
            onChange={handleChange}
            error={!!fieldErrors.password}
            helperText={fieldErrors.password}
            required
          />
        )}
        <Button type="submit" variant="contained" disabled={submitting} startIcon={<SaveIcon />}>
          {isEdit ? t('users.form.editSubmit') : t('users.form.createSubmit')}
        </Button>
      </Box>

      {isEdit && (
        <Box mt={4}>
          <Typography variant="h6" gutterBottom>
            {t('users.form.resetPassword')}
          </Typography>
          <Box display="flex" gap={2} alignItems="start">
            <TextField
              label={t('users.form.newPassword')}
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              size="small"
              sx={{ flexGrow: 1 }}
            />
            <Button
              onClick={handleResetPassword}
              variant="outlined"
              startIcon={<LockResetIcon />}
              sx={{ flexShrink: 0 }}
            >
              {t('users.form.resetSubmit')}
            </Button>
          </Box>
        </Box>
      )}
    </Box>
  )
}
