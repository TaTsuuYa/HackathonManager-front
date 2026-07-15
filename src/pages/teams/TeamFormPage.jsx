import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import Box from '../../components/Box'
import Typography from '@mui/material/Typography'
import TextField from '@mui/material/TextField'
import Button from '@mui/material/Button'
import SaveIcon from '@mui/icons-material/Save'
import { useTeam } from '../../hooks/useTeams'
import { createTeam, updateTeam } from '../../api/teams'
import { required } from '../../utils/validators'
import LoadingSpinner from '../../components/LoadingSpinner'
import ErrorAlert from '../../components/ErrorAlert'
import { useSnackbar } from '../../context/SnackbarContext'

const emptyForm = { name: '', description: '' }

export default function TeamFormPage() {
  const { t } = useTranslation()
  const { id } = useParams()
  const isEdit = !!id
  const navigate = useNavigate()
  const { data: team, loading } = useTeam(isEdit ? id : null)
  const { showSuccess } = useSnackbar()

  const [form, setForm] = useState(emptyForm)
  const [fieldErrors, setFieldErrors] = useState({})
  const [error, setError] = useState(null)
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    if (isEdit && team) {
      setForm({ name: team.name, description: team.description })
    }
  }, [isEdit, team])

  function handleChange(e) {
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }))
  }

  function validate() {
    const errors = {}
    const nameError = required(form.name)
    if (nameError) errors.name = nameError
    const descriptionError = required(form.description)
    if (descriptionError) errors.description = descriptionError
    setFieldErrors(errors)
    return Object.keys(errors).length === 0
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setError(null)
    if (!validate()) return
    setSubmitting(true)
    try {
      const result = isEdit
        ? await updateTeam(id, { ...form, leaderId: team.leaderId })
        : await createTeam(form)
      showSuccess(isEdit ? t('teams.form.updated') : t('teams.form.created'))
      navigate(`/teams/${result.id}`)
    } catch (err) {
      setError(err)
      setFieldErrors(err.fieldErrors || {})
    } finally {
      setSubmitting(false)
    }
  }

  if (isEdit && loading) return <LoadingSpinner />

  return (
    <Box maxWidth={500} mx="auto">
      <Typography variant="h4" gutterBottom>
        {isEdit ? t('teams.form.editTitle') : t('teams.form.newTitle')}
      </Typography>
      <ErrorAlert error={error} sx={{ mb: 2 }} />
      <Box component="form" onSubmit={handleSubmit} display="flex" flexDirection="column" gap={2}>
        <TextField
          label={t('teams.form.name')}
          name="name"
          value={form.name}
          onChange={handleChange}
          error={!!fieldErrors.name}
          helperText={fieldErrors.name}
          required
          autoFocus
        />
        <TextField
          label={t('teams.form.description')}
          name="description"
          value={form.description}
          onChange={handleChange}
          error={!!fieldErrors.description}
          helperText={fieldErrors.description}
          multiline
          minRows={3}
          required
        />
        <Button type="submit" variant="contained" disabled={submitting} startIcon={<SaveIcon />}>
          {isEdit ? t('teams.form.editSubmit') : t('teams.form.createSubmit')}
        </Button>
      </Box>
    </Box>
  )
}
