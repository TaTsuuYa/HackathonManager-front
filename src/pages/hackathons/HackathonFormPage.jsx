import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import dayjs from 'dayjs'
import Box from '../../components/Box'
import Typography from '@mui/material/Typography'
import TextField from '@mui/material/TextField'
import Button from '@mui/material/Button'
import SaveIcon from '@mui/icons-material/Save'
import { DateTimePicker } from '@mui/x-date-pickers/DateTimePicker'
import { useHackathon } from '../../hooks/useHackathons'
import { createHackathon, updateHackathon } from '../../api/hackathons'
import { required, isFutureDate, isAfterDate } from '../../utils/validators'
import LoadingSpinner from '../../components/LoadingSpinner'
import ErrorAlert from '../../components/ErrorAlert'
import { useSnackbar } from '../../context/SnackbarContext'

const emptyForm = { theme: '', rules: '', evaluationCriteria: '', startDate: null, endDate: null }

export default function HackathonFormPage() {
  const { t } = useTranslation()
  const { id } = useParams()
  const isEdit = !!id
  const navigate = useNavigate()
  const { data: hackathon, loading } = useHackathon(isEdit ? id : null)
  const { showSuccess } = useSnackbar()

  const [form, setForm] = useState(emptyForm)
  const [fieldErrors, setFieldErrors] = useState({})
  const [error, setError] = useState(null)
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    if (isEdit && hackathon) {
      setForm({
        theme: hackathon.theme,
        rules: hackathon.rules,
        evaluationCriteria: hackathon.evaluationCriteria,
        startDate: dayjs(hackathon.startDate),
        endDate: dayjs(hackathon.endDate),
      })
    }
  }, [isEdit, hackathon])

  function handleChange(e) {
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }))
  }

  function validate() {
    const errors = {}
    const themeError = required(form.theme)
    if (themeError) errors.theme = themeError
    const rulesError = required(form.rules)
    if (rulesError) errors.rules = rulesError
    const criteriaError = required(form.evaluationCriteria)
    if (criteriaError) errors.evaluationCriteria = criteriaError

    const startError = required(form.startDate) || isFutureDate(form.startDate)
    if (startError) errors.startDate = startError
    const endError = required(form.endDate) || isFutureDate(form.endDate) || isAfterDate(form.endDate, form.startDate)
    if (endError) errors.endDate = endError

    setFieldErrors(errors)
    return Object.keys(errors).length === 0
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setError(null)
    if (!validate()) return
    setSubmitting(true)
    const dto = {
      theme: form.theme,
      rules: form.rules,
      evaluationCriteria: form.evaluationCriteria,
      startDate: form.startDate.toISOString(),
      endDate: form.endDate.toISOString(),
    }
    try {
      const result = isEdit ? await updateHackathon(id, dto) : await createHackathon(dto)
      showSuccess(isEdit ? t('hackathons.form.updated') : t('hackathons.form.created'))
      navigate(`/hackathons/${result.id}`)
    } catch (err) {
      setError(err)
      setFieldErrors(err.fieldErrors || {})
    } finally {
      setSubmitting(false)
    }
  }

  if (isEdit && loading) return <LoadingSpinner />

  return (
    <Box maxWidth={600} mx="auto">
      <Typography variant="h4" gutterBottom>
        {isEdit ? t('hackathons.form.editTitle') : t('hackathons.form.newTitle')}
      </Typography>
      <ErrorAlert error={error} sx={{ mb: 2 }} />
      <Box component="form" onSubmit={handleSubmit} display="flex" flexDirection="column" gap={2}>
        <TextField
          label={t('hackathons.form.theme')}
          name="theme"
          value={form.theme}
          onChange={handleChange}
          error={!!fieldErrors.theme}
          helperText={fieldErrors.theme}
          required
        />
        <TextField
          label={t('hackathons.form.rules')}
          name="rules"
          value={form.rules}
          onChange={handleChange}
          error={!!fieldErrors.rules}
          helperText={fieldErrors.rules}
          multiline
          minRows={3}
          required
        />
        <TextField
          label={t('hackathons.form.evaluationCriteria')}
          name="evaluationCriteria"
          value={form.evaluationCriteria}
          onChange={handleChange}
          error={!!fieldErrors.evaluationCriteria}
          helperText={fieldErrors.evaluationCriteria}
          multiline
          minRows={3}
          required
        />
        <DateTimePicker
          label={t('hackathons.form.startDate')}
          value={form.startDate}
          onChange={(value) => setForm((f) => ({ ...f, startDate: value }))}
          slotProps={{ textField: { error: !!fieldErrors.startDate, helperText: fieldErrors.startDate } }}
        />
        <DateTimePicker
          label={t('hackathons.form.endDate')}
          value={form.endDate}
          onChange={(value) => setForm((f) => ({ ...f, endDate: value }))}
          slotProps={{ textField: { error: !!fieldErrors.endDate, helperText: fieldErrors.endDate } }}
        />
        <Button type="submit" variant="contained" disabled={submitting} startIcon={<SaveIcon />}>
          {isEdit ? t('hackathons.form.editSubmit') : t('hackathons.form.createSubmit')}
        </Button>
      </Box>
    </Box>
  )
}
