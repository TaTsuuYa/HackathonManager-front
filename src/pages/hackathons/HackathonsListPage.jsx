import { Link as RouterLink } from 'react-router-dom'
import Box from '../../components/Box'
import Typography from '@mui/material/Typography'
import TextField from '@mui/material/TextField'
import MenuItem from '@mui/material/MenuItem'
import Button from '@mui/material/Button'
import Table from '@mui/material/Table'
import TableContainer from '@mui/material/TableContainer'
import TableHead from '@mui/material/TableHead'
import TableBody from '@mui/material/TableBody'
import TableRow from '@mui/material/TableRow'
import TableCell from '@mui/material/TableCell'
import Chip from '@mui/material/Chip'
import Grid from '@mui/material/Grid'
import AddIcon from '@mui/icons-material/Add'
import { useHackathons } from '../../hooks/useHackathons'
import { useAuth } from '../../context/AuthContext'
import { useQueryParams } from '../../hooks/useQueryParams'
import { useDebouncedValue } from '../../hooks/useDebouncedValue'
import { usePagination } from '../../hooks/usePagination'
import { HackathonStatus, HackathonStatusLabels, HackathonStatusColors, RoleNames } from '../../utils/enums'
import ErrorAlert from '../../components/ErrorAlert'
import HackathonCard from '../../components/HackathonCard'
import TableSkeleton from '../../components/TableSkeleton'
import CardGridSkeleton from '../../components/CardGridSkeleton'
import PaginationControls from '../../components/PaginationControls'

export default function HackathonsListPage() {
  const { user } = useAuth()
  const isAdmin = user?.role === RoleNames.Admin
  const isMentor = user?.role === RoleNames.Mentor
  const { get, update } = useQueryParams()
  const theme = get('theme', '')
  // Mentors review ended hackathons, so default the filter to Ended for them
  // — everyone else still defaults to "All". "all" is a sentinel so a Mentor
  // can explicitly pick "All" without it being indistinguishable from unset.
  const rawStatus = get('status', '')
  const status =
    rawStatus === 'all' ? '' : rawStatus === '' && isMentor ? String(HackathonStatus.Ended) : rawStatus
  const debouncedTheme = useDebouncedValue(theme)
  const { page, pageSize, setPage, setPageSize } = usePagination({ get, update })

  const filters = { Page: page, PageSize: pageSize }
  if (debouncedTheme) filters.Theme = debouncedTheme
  if (status !== '') filters.Status = status

  const { data: hackathons, meta, loading, error } = useHackathons(filters)

  function handleThemeChange(value) {
    update({ theme: value, page: '' })
  }

  function handleStatusChange(value) {
    update({ status: value === '' && isMentor ? 'all' : value, page: '' })
  }

  return (
    <div>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={2} flexWrap="wrap" gap={2}>
        <Typography variant="h4">Hackathons</Typography>
        {isAdmin && (
          <Button component={RouterLink} to="/hackathons/new" variant="contained" startIcon={<AddIcon />}>
            New Hackathon
          </Button>
        )}
      </Box>

      <Box display="flex" flexWrap="wrap" gap={2} mb={3}>
        <TextField label="Theme" value={theme} onChange={(e) => handleThemeChange(e.target.value)} size="small" />
        <TextField
          select
          label="Status"
          value={status}
          onChange={(e) => handleStatusChange(e.target.value)}
          size="small"
          sx={{ minWidth: 150 }}
        >
          <MenuItem value="">All</MenuItem>
          {Object.entries(HackathonStatusLabels).map(([value, label]) => (
            <MenuItem key={value} value={value}>
              {label}
            </MenuItem>
          ))}
        </TextField>
      </Box>

      <ErrorAlert error={error} />

      {loading && (isAdmin ? (
        <TableContainer><Table>
          <TableHead>
            <TableRow>
              <TableCell>Theme</TableCell>
              <TableCell>Status</TableCell>
              <TableCell>Start</TableCell>
              <TableCell>End</TableCell>
              <TableCell />
            </TableRow>
          </TableHead>
          <TableSkeleton columns={5} />
        </Table></TableContainer>
      ) : (
        <CardGridSkeleton />
      ))}

      {!loading && !error && isAdmin && (
        <TableContainer><Table>
          <TableHead>
            <TableRow>
              <TableCell>Theme</TableCell>
              <TableCell>Status</TableCell>
              <TableCell>Start</TableCell>
              <TableCell>End</TableCell>
              <TableCell />
            </TableRow>
          </TableHead>
          <TableBody>
            {hackathons?.map((h) => (
              <TableRow key={h.id}>
                <TableCell>{h.theme}</TableCell>
                <TableCell>
                  <Chip size="small" label={HackathonStatusLabels[h.status]} color={HackathonStatusColors[h.status]} />
                </TableCell>
                <TableCell>{new Date(h.startDate).toLocaleDateString()}</TableCell>
                <TableCell>{new Date(h.endDate).toLocaleDateString()}</TableCell>
                <TableCell align="right">
                  <Button component={RouterLink} to={`/hackathons/${h.id}`} size="small">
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
          {hackathons?.length === 0 && (
            <Typography color="text.secondary">No hackathons match your filters.</Typography>
          )}
          <Grid container spacing={2}>
            {hackathons?.map((h) => (
              <Grid key={h.id} size={{ xs: 12, sm: 6, md: 4 }}>
                <HackathonCard hackathon={h} />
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
