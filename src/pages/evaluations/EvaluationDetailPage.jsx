import { useState } from 'react'
import { useParams, useNavigate, Link as RouterLink } from 'react-router-dom'
import Box from '../../components/Box'
import Typography from '@mui/material/Typography'
import Button from '@mui/material/Button'
import Link from '@mui/material/Link'
import Grid from '@mui/material/Grid'
import { useEvaluation } from '../../hooks/useEvaluations'
import { useAuth } from '../../context/AuthContext'
import { deleteEvaluation } from '../../api/evaluations'
import LoadingSpinner from '../../components/LoadingSpinner'
import ErrorAlert from '../../components/ErrorAlert'
import ConfirmDialog from '../../components/ConfirmDialog'
import { useSnackbar } from '../../context/SnackbarContext'
import DeleteIcon from '@mui/icons-material/Delete'

export default function EvaluationDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { user } = useAuth()
  const { data: evaluation, loading, error } = useEvaluation(id)
  const { showSuccess, showError } = useSnackbar()
  const [confirmDelete, setConfirmDelete] = useState(false)

  if (loading) return <LoadingSpinner />
  if (error) return <ErrorAlert error={error} />
  if (!evaluation) return null

  const canDelete = user?.id === evaluation.mentorId

  async function handleDelete() {
    try {
      await deleteEvaluation(id)
      showSuccess('Evaluation deleted.')
      navigate('/evaluations')
    } catch (err) {
      showError(err.message)
      setConfirmDelete(false)
    }
  }

  return (
    <div>
      <Box display="flex" justifyContent="space-between" alignItems="start" mb={2} flexWrap="wrap" gap={2}>
        <Typography variant="h4">Evaluation #{evaluation.id}</Typography>
        {canDelete && (
          <Button color="error" variant="outlined" onClick={() => setConfirmDelete(true)} startIcon={<DeleteIcon />}>
            Delete
          </Button>
        )}
      </Box>

      <Typography variant="body2" color="text.secondary" gutterBottom>
        <Link component={RouterLink} to={`/hackathons/${evaluation.hackathonId}`}>
          {evaluation.hackathonTheme}
        </Link>{' '}
        —{' '}
        <Link component={RouterLink} to={`/teams/${evaluation.teamId}`}>
          {evaluation.teamName}
        </Link>{' '}
        — evaluated by {evaluation.mentorName}
      </Typography>

      <Link component={RouterLink} to={`/submissions/${evaluation.submissionId}`} sx={{ display: 'inline-block', mt: 1, mb: 2 }}>
        View submission
      </Link>

      <Grid container spacing={2} sx={{ mt: 1 }}>
        <Grid size={{ xs: 6, sm: 3 }}>
          <Typography variant="overline" color="text.secondary">
            Innovation
          </Typography>
          <Typography variant="h5">{evaluation.innovationScore}</Typography>
        </Grid>
        <Grid size={{ xs: 6, sm: 3 }}>
          <Typography variant="overline" color="text.secondary">
            Technical quality
          </Typography>
          <Typography variant="h5">{evaluation.technicalQualityScore}</Typography>
        </Grid>
        <Grid size={{ xs: 6, sm: 3 }}>
          <Typography variant="overline" color="text.secondary">
            Presentation
          </Typography>
          <Typography variant="h5">{evaluation.presentationQualityScore}</Typography>
        </Grid>
        <Grid size={{ xs: 6, sm: 3 }}>
          <Typography variant="overline" color="text.secondary">
            Solution pertinence
          </Typography>
          <Typography variant="h5">{evaluation.solutionPertinenceScore}</Typography>
        </Grid>
      </Grid>

      <ConfirmDialog
        open={confirmDelete}
        title="Delete evaluation"
        description="This will permanently delete this evaluation. Continue?"
        confirmLabel="Delete"
        confirmColor="error"
        onConfirm={handleDelete}
        onClose={() => setConfirmDelete(false)}
      />
    </div>
  )
}
