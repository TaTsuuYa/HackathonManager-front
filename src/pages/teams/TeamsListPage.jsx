import { Link as RouterLink } from 'react-router-dom'
import Box from '../../components/Box'
import Typography from '@mui/material/Typography'
import TextField from '@mui/material/TextField'
import Button from '@mui/material/Button'
import Table from '@mui/material/Table'
import TableContainer from '@mui/material/TableContainer'
import TableHead from '@mui/material/TableHead'
import TableBody from '@mui/material/TableBody'
import TableRow from '@mui/material/TableRow'
import TableCell from '@mui/material/TableCell'
import Grid from '@mui/material/Grid'
import FormControlLabel from '@mui/material/FormControlLabel'
import Checkbox from '@mui/material/Checkbox'
import AddIcon from '@mui/icons-material/Add'
import { useTeams } from '../../hooks/useTeams'
import { useAuth } from '../../context/AuthContext'
import { useQueryParams } from '../../hooks/useQueryParams'
import { useDebouncedValue } from '../../hooks/useDebouncedValue'
import { usePagination } from '../../hooks/usePagination'
import { RoleNames } from '../../utils/enums'
import ErrorAlert from '../../components/ErrorAlert'
import TeamCard from '../../components/TeamCard'
import TableSkeleton from '../../components/TableSkeleton'
import CardGridSkeleton from '../../components/CardGridSkeleton'
import PaginationControls from '../../components/PaginationControls'

export default function TeamsListPage() {
  const { user, isAuthenticated } = useAuth()
  const isAdmin = user?.role === RoleNames.Admin
  const isMentor = user?.role === RoleNames.Mentor
  const { get, update } = useQueryParams()
  const query = get('query', '')
  // Only Participants typically lead/belong to teams, so this only defaults
  // to checked for them — for Admin/Mentor it'd otherwise look empty by default.
  const rawOnlyMine = get('onlyMine', '')
  const onlyMine = rawOnlyMine === '' ? user?.role === RoleNames.Participant : rawOnlyMine === '1'
  const debouncedQuery = useDebouncedValue(query)
  const { page, pageSize, setPage, setPageSize } = usePagination({ get, update })

  const filters = { Page: page, PageSize: pageSize }
  if (debouncedQuery) filters.Query = debouncedQuery
  if (isAuthenticated && onlyMine) filters.MemberId = user.id

  const { data: teams, meta, loading, error } = useTeams(filters)

  function handleQueryChange(value) {
    update({ query: value, page: '' })
  }

  function handleOnlyMineChange(checked) {
    update({ onlyMine: checked ? '1' : '0', page: '' })
  }

  return (
    <div>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={2} flexWrap="wrap" gap={2}>
        <Typography variant="h4">Teams</Typography>
        {isAuthenticated && !isAdmin && !isMentor && (
          <Button component={RouterLink} to="/teams/new" variant="contained" startIcon={<AddIcon />}>
            New Team
          </Button>
        )}
      </Box>

      <Box display="flex" flexWrap="wrap" alignItems="center" gap={2} mb={3}>
        <TextField label="Search" value={query} onChange={(e) => handleQueryChange(e.target.value)} size="small" />
        {isAuthenticated && (
          <FormControlLabel
            control={<Checkbox checked={onlyMine} onChange={(e) => handleOnlyMineChange(e.target.checked)} />}
            label="Only my teams"
          />
        )}
      </Box>

      <ErrorAlert error={error} />

      {loading && (isAdmin ? (
        <TableContainer><Table>
          <TableHead>
            <TableRow>
              <TableCell>Name</TableCell>
              <TableCell>Leader</TableCell>
              <TableCell>Members</TableCell>
              <TableCell />
            </TableRow>
          </TableHead>
          <TableSkeleton columns={4} />
        </Table></TableContainer>
      ) : (
        <CardGridSkeleton />
      ))}

      {!loading && !error && isAdmin && (
        <TableContainer><Table>
          <TableHead>
            <TableRow>
              <TableCell>Name</TableCell>
              <TableCell>Leader</TableCell>
              <TableCell>Members</TableCell>
              <TableCell />
            </TableRow>
          </TableHead>
          <TableBody>
            {teams?.map((t) => (
              <TableRow key={t.id}>
                <TableCell>{t.name}</TableCell>
                <TableCell>{t.leaderDisplayName}</TableCell>
                <TableCell>{t.members?.length ?? 0}</TableCell>
                <TableCell align="right">
                  <Button component={RouterLink} to={`/teams/${t.id}`} size="small">
                    View
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table></TableContainer>
      )}

      {!loading && !error && !isAdmin && (
        <>
          {teams?.length === 0 && (
            <Typography color="text.secondary">
              {onlyMine ? "You're not part of any teams yet." : 'No teams match your search.'}
            </Typography>
          )}
          <Grid container spacing={2}>
            {teams?.map((t) => (
              <Grid key={t.id} size={{ xs: 12, sm: 6, md: 4 }}>
                <TeamCard team={t} />
              </Grid>
            ))}
          </Grid>
        </>
      )}

      {!loading && !error && (
        <PaginationControls
          page={page}
          pageSize={pageSize}
          meta={meta}
          onPageChange={setPage}
          onPageSizeChange={setPageSize}
        />
      )}
    </div>
  )
}
