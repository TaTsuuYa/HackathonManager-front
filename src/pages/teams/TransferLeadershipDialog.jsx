import { useState } from 'react'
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
      showSuccess('Leadership transferred — you left the team.')
      onDone()
    } catch (err) {
      setError(err)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <Dialog open={open} onClose={onClose}>
      <DialogTitle>Transfer leadership to leave the team</DialogTitle>
      <DialogContent>
        <DialogContentText sx={{ mb: 2 }}>
          As the team leader, you must choose a new leader before you can leave.
        </DialogContentText>
        <ErrorAlert error={error} sx={{ mb: 2 }} />
        {candidates.length === 0 ? (
          <DialogContentText color="error">
            There are no other members to promote. Add a member first, or delete the team instead.
          </DialogContentText>
        ) : (
          <TextField
            select
            fullWidth
            label="New leader"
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
        <Button onClick={onClose}>Cancel</Button>
        <Button
          onClick={handleConfirm}
          variant="contained"
          disabled={!newLeaderId || submitting || candidates.length === 0}
        >
          Transfer & leave
        </Button>
      </DialogActions>
    </Dialog>
  )
}
