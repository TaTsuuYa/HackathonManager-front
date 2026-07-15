import { Link as RouterLink } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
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
import { formatDate } from '../../utils/formatDate'
import ErrorAlert from '../../components/ErrorAlert'
import HackathonCard from '../../components/HackathonCard'
import TableSkeleton from '../../components/TableSkeleton'
import CardGridSkeleton from '../../components/CardGridSkeleton'
import PaginationControls from '../../components/PaginationControls'

export default function HackathonsListPage() {
  const { t, i18n } = useTranslation()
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
        <Typography variant="h4">{t('hackathons.list.title')}</Typography>
        {isAdmin && (
          <Button component={RouterLink} to="/hackathons/new" variant="contained" startIcon={<AddIcon />}>
            {t('hackathons.list.newHackathon')}
          </Button>
        )}
      </Box>

      <Box display="flex" flexWrap="wrap" gap={2} mb={3}>
        <TextField
          label={t('hackathons.list.themeFilter')}
          value={theme}
          onChange={(e) => handleThemeChange(e.target.value)}
          size="small"
        />
        <TextField
          select
          label={t('hackathons.list.statusFilter')}
          value={status}
          onChange={(e) => handleStatusChange(e.target.value)}
          size="small"
          sx={{ minWidth: 150 }}
        >
          <MenuItem value="">{t('common.all')}</MenuItem>
          {Object.keys(HackathonStatusLabels).map((value) => (
            <MenuItem key={value} value={value}>
              {t(`enums.hackathonStatus.${value}`)}
            </MenuItem>
          ))}
        </TextField>
      </Box>

      <ErrorAlert error={error} />

      {loading && (isAdmin ? (
        <TableContainer><Table>
          <TableHead>
            <TableRow>
              <TableCell>{t('hackathons.list.table.theme')}</TableCell>
              <TableCell>{t('hackathons.list.table.status')}</TableCell>
              <TableCell>{t('hackathons.list.table.start')}</TableCell>
              <TableCell>{t('hackathons.list.table.end')}</TableCell>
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
              <TableCell>{t('hackathons.list.table.theme')}</TableCell>
              <TableCell>{t('hackathons.list.table.status')}</TableCell>
              <TableCell>{t('hackathons.list.table.start')}</TableCell>
              <TableCell>{t('hackathons.list.table.end')}</TableCell>
              <TableCell />
            </TableRow>
          </TableHead>
          <TableBody>
            {hackathons?.map((h) => (
              <TableRow key={h.id}>
                <TableCell>{h.theme}</TableCell>
                <TableCell>
                  <Chip
                    size="small"
                    label={t(`enums.hackathonStatus.${h.status}`)}
                    color={HackathonStatusColors[h.status]}
                  />
                </TableCell>
                <TableCell>{formatDate(h.startDate, i18n.language)}</TableCell>
                <TableCell>{formatDate(h.endDate, i18n.language)}</TableCell>
                <TableCell align="right">
                  <Button component={RouterLink} to={`/hackathons/${h.id}`} size="small">
                    {t('common.view')}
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
            <Typography color="text.secondary">{t('hackathons.list.noMatches')}</Typography>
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
