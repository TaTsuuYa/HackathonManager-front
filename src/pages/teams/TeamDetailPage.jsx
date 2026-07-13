import { useState } from 'react'
import { useParams, useNavigate, Link as RouterLink } from 'react-router-dom'
import Box from '../../components/Box'
import Typography from '@mui/material/Typography'
import Button from '@mui/material/Button'
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import CardActions from '@mui/material/CardActions'
import Avatar from '@mui/material/Avatar'
import Grid from '@mui/material/Grid'
import Chip from '@mui/material/Chip'
import Tooltip from '@mui/material/Tooltip'
import { useTeam } from '../../hooks/useTeams'
import { useAuth } from '../../context/AuthContext'
import { joinTeam, leaveTeam, kickMember, deleteTeam } from '../../api/teams'
import { RoleNames } from '../../utils/enums'
import LoadingSpinner from '../../components/LoadingSpinner'
import ErrorAlert from '../../components/ErrorAlert'
import ConfirmDialog from '../../components/ConfirmDialog'
import TransferLeadershipDialog from './TransferLeadershipDialog'
import { useSnackbar } from '../../context/SnackbarContext'
import EditIcon from '@mui/icons-material/Edit'
import DeleteIcon from '@mui/icons-material/Delete'
import GroupAddIcon from '@mui/icons-material/GroupAdd'
import LogoutIcon from '@mui/icons-material/Logout'
import PersonRemoveIcon from '@mui/icons-material/PersonRemove'

export default function TeamDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { user, isAuthenticated } = useAuth()
  const { data: team, loading, error, refetch } = useTeam(id)
  const { showSuccess, showError } = useSnackbar()
  const [confirmLeave, setConfirmLeave] = useState(false)
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [transferOpen, setTransferOpen] = useState(false)
  const [kickTarget, setKickTarget] = useState(null)

  if (loading) return <LoadingSpinner />
  if (error) return <ErrorAlert error={error} />
  if (!team) return null

  const isMember = isAuthenticated && team.members?.some((m) => m.id === user.id)
  const isLeader = isAuthenticated && user.id === team.leaderId
  const isAdmin = isAuthenticated && user.role === RoleNames.Admin
  const isMentor = isAuthenticated && user.role === RoleNames.Mentor
  const leaderMember = team.members?.find((m) => m.id === team.leaderId)
  const otherMembers = team.members?.filter((m) => m.id !== team.leaderId) ?? []

  async function handleJoin() {
    try {
      await joinTeam(team.id)
      showSuccess('You joined the team.')
      refetch()
    } catch (err) {
      showError(err.message)
    }
  }

  async function handleLeaveClick() {
    if (isLeader) {
      setTransferOpen(true)
    } else {
      setConfirmLeave(true)
    }
  }

  async function handleLeaveConfirm() {
    setConfirmLeave(false)
    try {
      await leaveTeam(team.id)
      showSuccess('You left the team.')
      refetch()
    } catch (err) {
      showError(err.message)
    }
  }

  async function handleKickConfirm() {
    const target = kickTarget
    setKickTarget(null)
    try {
      await kickMember(team.id, target.id)
      showSuccess(`${target.displayName} removed from the team.`)
      refetch()
    } catch (err) {
      showError(err.message)
    }
  }

  async function handleDelete() {
    try {
      await deleteTeam(team.id)
      showSuccess('Team deleted.')
      navigate('/teams')
    } catch (err) {
      showError(err.message)
      setConfirmDelete(false)
    }
  }

  return (
    <div>
      <Box display="flex" justifyContent="space-between" alignItems="start" mb={2} flexWrap="wrap" gap={2}>
        <Box>
          <Typography variant="h4">{team.name}</Typography>
          <Typography variant="body1" color="text.secondary" sx={{ mt: 1 }}>
            {team.description}
          </Typography>
        </Box>
        <Box display="flex" gap={1}>
          {isLeader && (
            <>
              <Button
                component={RouterLink}
                to={`/teams/${id}/edit`}
                variant="outlined"
                startIcon={<EditIcon />}
              >
                Edit
              </Button>
              <Button
                color="error"
                variant="outlined"
                onClick={() => setConfirmDelete(true)}
                startIcon={<DeleteIcon />}
              >
                Delete
              </Button>
            </>
          )}
          {isAuthenticated &&
            (isMember ? (
              <Button variant="outlined" onClick={handleLeaveClick} startIcon={<LogoutIcon />}>
                Leave
              </Button>
            ) : (
              !isAdmin &&
              !isMentor && (
                <Button variant="contained" onClick={handleJoin} startIcon={<GroupAddIcon />}>
                  Join
                </Button>
              )
            ))}
        </Box>
      </Box>

      <Typography variant="h6" gutterBottom>
        Leader
      </Typography>
      <Card sx={{ mb: 3, borderLeft: 4, borderColor: 'primary.main' }}>
        <CardContent>
          <Box display="flex" alignItems="center" gap={2}>
            <Avatar sx={{ bgcolor: 'primary.main' }}>
              {(leaderMember?.displayName ?? team.leaderDisplayName)?.[0]?.toUpperCase()}
            </Avatar>
            <Typography variant="subtitle1" sx={{ flexGrow: 1 }}>
              {leaderMember?.displayName ?? team.leaderDisplayName}
            </Typography>
            <Chip size="small" color="primary" label="Leader" />
          </Box>
        </CardContent>
      </Card>

      <Typography variant="h6" gutterBottom>
        Members
      </Typography>
      {otherMembers.length === 0 && (
        <Typography color="text.secondary">No other members yet.</Typography>
      )}
      <Grid container spacing={2}>
        {otherMembers.map((m) => (
          <Grid key={m.id} size={{ xs: 12, sm: 6, md: 4 }}>
            <Card>
              <CardContent>
                <Box display="flex" alignItems="center" gap={2}>
                  <Avatar>{m.displayName?.[0]?.toUpperCase()}</Avatar>
                  <Typography variant="subtitle1" sx={{ flexGrow: 1 }}>
                    {m.displayName}
                  </Typography>
                  <Chip size="small" label="Member" />
                </Box>
              </CardContent>
              {isLeader && (
                <CardActions>
                  <Tooltip title="Remove from team">
                    <Button
                      size="small"
                      color="error"
                      onClick={() => setKickTarget(m)}
                      startIcon={<PersonRemoveIcon fontSize="small" />}
                    >
                      Kick
                    </Button>
                  </Tooltip>
                </CardActions>
              )}
            </Card>
          </Grid>
        ))}
      </Grid>

      <ConfirmDialog
        open={confirmLeave}
        title="Leave team"
        description="Are you sure you want to leave this team?"
        confirmLabel="Leave"
        confirmColor="warning"
        onConfirm={handleLeaveConfirm}
        onClose={() => setConfirmLeave(false)}
      />

      <ConfirmDialog
        open={!!kickTarget}
        title="Remove member"
        description={`Remove ${kickTarget?.displayName} from this team?`}
        confirmLabel="Remove"
        confirmColor="error"
        onConfirm={handleKickConfirm}
        onClose={() => setKickTarget(null)}
      />

      <ConfirmDialog
        open={confirmDelete}
        title="Delete team"
        description="This will permanently delete this team. Continue?"
        confirmLabel="Delete"
        confirmColor="error"
        onConfirm={handleDelete}
        onClose={() => setConfirmDelete(false)}
      />

      <TransferLeadershipDialog
        open={transferOpen}
        team={team}
        onClose={() => setTransferOpen(false)}
        onDone={() => {
          setTransferOpen(false)
          refetch()
        }}
      />
    </div>
  )
}
