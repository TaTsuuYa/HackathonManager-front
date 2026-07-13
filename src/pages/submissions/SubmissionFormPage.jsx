import { useState } from 'react'
import { useNavigate, Link as RouterLink } from 'react-router-dom'
import Box from '../../components/Box'
import Typography from '@mui/material/Typography'
import TextField from '@mui/material/TextField'
import MenuItem from '@mui/material/MenuItem'
import Button from '@mui/material/Button'
import Link from '@mui/material/Link'
import UploadFileIcon from '@mui/icons-material/UploadFile'
import { useTeams } from '../../hooks/useTeams'
import { useHackathons, useHackathon } from '../../hooks/useHackathons'
import { useSubmissions } from '../../hooks/useSubmissions'
import { useAuth } from '../../context/AuthContext'
import { createSubmission } from '../../api/submissions'
import { required, isValidUrl, withinGracePeriod } from '../../utils/validators'
import { SUBMISSION_GRACE_PERIOD_MINUTES } from '../../utils/enums'
import LoadingSpinner from '../../components/LoadingSpinner'
import ErrorAlert from '../../components/ErrorAlert'
import { useSnackbar } from '../../context/SnackbarContext'

const emptyForm = { teamId: '', hackathonId: '', title: '', description: '', url: '' }

export default function SubmissionFormPage() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const { showSuccess } = useSnackbar()
  const [form, setForm] = useState(emptyForm)
  const [fieldErrors, setFieldErrors] = useState({})
  const [error, setError] = useState(null)
  const [submitting, setSubmitting] = useState(false)

  const { data: ledTeams, loading: teamsLoading } = useTeams({ LeaderId: user.id })
  // PageSize: 100 (the API max) so the dropdown isn't silently missing options past page 1.
  const { data: hackathons } = useHackathons({ PageSize: 100 })
  const { data: hackathon } = useHackathon(form.hackathonId || null)
  const { data: existingSubmissions } = useSubmissions(
    { TeamId: form.teamId, HackathonId: form.hackathonId },
    !!(form.teamId && form.hackathonId)
  )

  function handleChange(e) {
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }))
  }

  if (teamsLoading) return <LoadingSpinner />

  if (!ledTeams || ledTeams.length === 0) {
    return (
      <Typography color="text.secondary">
        You must be leading a team to submit a project. <Link component={RouterLink} to="/teams">Browse teams</Link> or{' '}
        <Link component={RouterLink} to="/teams/new">create one</Link>.
      </Typography>
    )
  }

  const alreadySubmitted = existingSubmissions?.length > 0
  const deadlinePassed = hackathon && !withinGracePeriod(hackathon.endDate, SUBMISSION_GRACE_PERIOD_MINUTES)

  function validate() {
    const errors = {}
    const teamError = required(form.teamId)
    if (teamError) errors.teamId = teamError
    const hackathonError = required(form.hackathonId)
    if (hackathonError) errors.hackathonId = hackathonError
    const titleError = required(form.title)
    if (titleError) errors.title = titleError
    const descriptionError = required(form.description)
    if (descriptionError) errors.description = descriptionError
    const urlError = required(form.url) || isValidUrl(form.url)
    if (urlError) errors.url = urlError
    setFieldErrors(errors)
    return Object.keys(errors).length === 0
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setError(null)
    if (!validate()) return
    if (alreadySubmitted || deadlinePassed) return
    setSubmitting(true)
    try {
      const result = await createSubmission({
        title: form.title,
        description: form.description,
        url: form.url,
        teamId: form.teamId,
        hackathonId: form.hackathonId,
      })
      showSuccess('Submission created.')
      navigate(`/submissions/${result.id}`)
    } catch (err) {
      setError(err)
      setFieldErrors(err.fieldErrors || {})
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <Box maxWidth={600} mx="auto">
      <Typography variant="h4" gutterBottom>
        Submit a project
      </Typography>
      <ErrorAlert error={error} sx={{ mb: 2 }} />
      <Box component="form" onSubmit={handleSubmit} display="flex" flexDirection="column" gap={2}>
        <TextField
          select
          label="Team"
          name="teamId"
          value={form.teamId}
          onChange={handleChange}
          error={!!fieldErrors.teamId}
          helperText={fieldErrors.teamId}
          required
        >
          {ledTeams.map((t) => (
            <MenuItem key={t.id} value={t.id}>
              {t.name}
            </MenuItem>
          ))}
        </TextField>
        <TextField
          select
          label="Hackathon"
          name="hackathonId"
          value={form.hackathonId}
          onChange={handleChange}
          error={!!fieldErrors.hackathonId}
          helperText={fieldErrors.hackathonId}
          required
        >
          {hackathons?.map((h) => (
            <MenuItem key={h.id} value={h.id}>
              {h.theme}
            </MenuItem>
          ))}
        </TextField>

        {alreadySubmitted && (
          <ErrorAlert error="Your team has already submitted a project for this hackathon." />
        )}
        {deadlinePassed && !alreadySubmitted && (
          <ErrorAlert error="The submission deadline for this hackathon has passed." />
        )}

        <TextField
          label="Title"
          name="title"
          value={form.title}
          onChange={handleChange}
          error={!!fieldErrors.title}
          helperText={fieldErrors.title}
          required
        />
        <TextField
          label="Description"
          name="description"
          value={form.description}
          onChange={handleChange}
          error={!!fieldErrors.description}
          helperText={fieldErrors.description}
          multiline
          minRows={3}
          required
        />
        <TextField
          label="URL"
          name="url"
          value={form.url}
          onChange={handleChange}
          error={!!fieldErrors.url}
          helperText={fieldErrors.url}
          placeholder="https://github.com/your-team/project"
          required
        />
        <Button
          type="submit"
          variant="contained"
          disabled={submitting || alreadySubmitted || deadlinePassed}
          startIcon={<UploadFileIcon />}
        >
          Submit
        </Button>
      </Box>
    </Box>
  )
}
