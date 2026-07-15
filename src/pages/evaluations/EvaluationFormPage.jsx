import { useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import Box from '../../components/Box'
import Typography from '@mui/material/Typography'
import TextField from '@mui/material/TextField'
import MenuItem from '@mui/material/MenuItem'
import Button from '@mui/material/Button'
import RateReviewIcon from '@mui/icons-material/RateReview'
import { useSubmissions } from '../../hooks/useSubmissions'
import { useEvaluations } from '../../hooks/useEvaluations'
import { useHackathon } from '../../hooks/useHackathons'
import { useAuth } from '../../context/AuthContext'
import { createEvaluation } from '../../api/evaluations'
import { inRange, required } from '../../utils/validators'
import { EvaluationScore, HackathonStatus } from '../../utils/enums'
import LoadingSpinner from '../../components/LoadingSpinner'
import ErrorAlert from '../../components/ErrorAlert'
import { useSnackbar } from '../../context/SnackbarContext'

const emptyForm = {
  submissionId: '',
  innovationScore: '',
  technicalQualityScore: '',
  presentationQualityScore: '',
  solutionPertinenceScore: '',
}

const scoreFields = [
  ['innovationScore', 'evaluations.criteria.innovation'],
  ['technicalQualityScore', 'evaluations.criteria.technical'],
  ['presentationQualityScore', 'evaluations.criteria.presentation'],
  ['solutionPertinenceScore', 'evaluations.criteria.pertinence'],
]

export default function EvaluationFormPage() {
  const { t } = useTranslation()
  const { user } = useAuth()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const { showSuccess } = useSnackbar()
  const [form, setForm] = useState(() => {
    const submissionId = searchParams.get('submissionId')
    return submissionId ? { ...emptyForm, submissionId: Number(submissionId) } : emptyForm
  })
  const [fieldErrors, setFieldErrors] = useState({})
  const [error, setError] = useState(null)
  const [submitting, setSubmitting] = useState(false)

  // PageSize: 100 (the API max) so the dropdown isn't silently missing options past page 1.
  const { data: submissions, loading: submissionsLoading } = useSubmissions({ PageSize: 100 })
  const selectedSubmission = submissions?.find((s) => s.id === form.submissionId)
  const { data: hackathon } = useHackathon(selectedSubmission?.hackathonId || null)
  const { data: existingEvaluations } = useEvaluations(
    { SubmissionId: form.submissionId },
    !!form.submissionId
  )

  function handleChange(e) {
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }))
  }

  if (submissionsLoading) return <LoadingSpinner />

  const hackathonNotClosed = hackathon && hackathon.status !== HackathonStatus.Ended
  const alreadyEvaluated = existingEvaluations?.some((ev) => ev.mentorId === user.id)

  function validate() {
    const errors = {}
    const submissionError = required(form.submissionId)
    if (submissionError) errors.submissionId = submissionError
    for (const [field] of scoreFields) {
      const scoreError = required(form[field]) || inRange(form[field], EvaluationScore.Min, EvaluationScore.Max)
      if (scoreError) errors[field] = scoreError
    }
    setFieldErrors(errors)
    return Object.keys(errors).length === 0
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setError(null)
    if (!validate()) return
    if (hackathonNotClosed || alreadyEvaluated) return
    setSubmitting(true)
    try {
      const result = await createEvaluation({
        submissionId: form.submissionId,
        innovationScore: Number(form.innovationScore),
        technicalQualityScore: Number(form.technicalQualityScore),
        presentationQualityScore: Number(form.presentationQualityScore),
        solutionPertinenceScore: Number(form.solutionPertinenceScore),
      })
      showSuccess(t('evaluations.form.submitted'))
      navigate(`/evaluations/${result.id}`)
    } catch (err) {
      setError(err)
      setFieldErrors(err.fieldErrors || {})
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <Box maxWidth={500} mx="auto">
      <Typography variant="h4" gutterBottom>
        {t('evaluations.form.title')}
      </Typography>
      <ErrorAlert error={error} sx={{ mb: 2 }} />
      <Box component="form" onSubmit={handleSubmit} display="flex" flexDirection="column" gap={2}>
        <TextField
          select
          label={t('evaluations.form.submission')}
          name="submissionId"
          value={form.submissionId}
          onChange={handleChange}
          error={!!fieldErrors.submissionId}
          helperText={fieldErrors.submissionId}
          required
        >
          {submissions?.map((s) => (
            <MenuItem key={s.id} value={s.id}>
              {s.title}
            </MenuItem>
          ))}
        </TextField>

        {hackathonNotClosed && <ErrorAlert error={t('evaluations.form.hackathonNotClosed')} />}
        {alreadyEvaluated && !hackathonNotClosed && <ErrorAlert error={t('evaluations.form.alreadyEvaluated')} />}

        {scoreFields.map(([field, labelKey]) => (
          <TextField
            key={field}
            label={t('evaluations.form.scoreLabel', { label: t(labelKey) })}
            name={field}
            type="number"
            inputProps={{ min: EvaluationScore.Min, max: EvaluationScore.Max, step: 0.5 }}
            value={form[field]}
            onChange={handleChange}
            error={!!fieldErrors[field]}
            helperText={fieldErrors[field]}
            required
          />
        ))}

        <Button
          type="submit"
          variant="contained"
          disabled={submitting || hackathonNotClosed || alreadyEvaluated}
          startIcon={<RateReviewIcon />}
        >
          {t('evaluations.form.submit')}
        </Button>
      </Box>
    </Box>
  )
}
