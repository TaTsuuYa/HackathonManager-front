import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import Dialog from '@mui/material/Dialog'
import DialogTitle from '@mui/material/DialogTitle'
import DialogContent from '@mui/material/DialogContent'
import DialogContentText from '@mui/material/DialogContentText'
import DialogActions from '@mui/material/DialogActions'
import Button from '@mui/material/Button'
import TextField from '@mui/material/TextField'
import MenuItem from '@mui/material/MenuItem'
import { updateTeam, leaveTeam } from '../../api/teams'
import ErrorAlert from '../../components/ErrorAlert'
import { useSnackbar } from '../../context/SnackbarContext'

// Shown when the team leader clicks "Leave": they must hand off leadership first.
export default function TransferLeadershipDialog({ open, team, onClose, onDone }) {
  const { t } = useTranslation()
  const { showSuccess } = useSnackbar()
  const [newLeaderId, setNewLeaderId] = useState('')
  const [error, setError] = useState(null)
  const [submitting, setSubmitting] = useState(false)

  const candidates = team?.members?.filter((m) => m.id !== team.leaderId) ?? []

  async function handleConfirm() {
    setError(null)
    if (!newLeaderId) return
    setSubmitting(true)
    try {
      await updateTeam(team.id, {
        name: team.name,
        description: team.description,
        leaderId: newLeaderId,
      })
      await leaveTeam(team.id)
      showSuccess(t('teams.transfer.success'))
      onDone()
    } catch (err) {
      setError(err)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <Dialog open={open} onClose={onClose}>
      <DialogTitle>{t('teams.transfer.title')}</DialogTitle>
      <DialogContent>
        <DialogContentText sx={{ mb: 2 }}>{t('teams.transfer.description')}</DialogContentText>
        <ErrorAlert error={error} sx={{ mb: 2 }} />
        {candidates.length === 0 ? (
          <DialogContentText color="error">{t('teams.transfer.noCandidates')}</DialogContentText>
        ) : (
          <TextField
            select
            fullWidth
            label={t('teams.transfer.newLeader')}
            value={newLeaderId}
            onChange={(e) => setNewLeaderId(e.target.value)}
          >
            {candidates.map((m) => (
              <MenuItem key={m.id} value={m.id}>
                {m.displayName}
              </MenuItem>
            ))}
          </TextField>
        )}
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>{t('common.cancel')}</Button>
        <Button
          onClick={handleConfirm}
          variant="contained"
          disabled={!newLeaderId || submitting || candidates.length === 0}
        >
          {t('teams.transfer.submit')}
        </Button>
      </DialogActions>
    </Dialog>
  )
}
