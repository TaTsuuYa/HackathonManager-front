import { Link as RouterLink } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import Box from '../../components/Box'
import Typography from '@mui/material/Typography'
import TextField from '@mui/material/TextField'
import Autocomplete from '@mui/material/Autocomplete'
import Button from '@mui/material/Button'
import Table from '@mui/material/Table'
import TableContainer from '@mui/material/TableContainer'
import TableHead from '@mui/material/TableHead'
import TableBody from '@mui/material/TableBody'
import TableRow from '@mui/material/TableRow'
import TableCell from '@mui/material/TableCell'
import RateReviewIcon from '@mui/icons-material/RateReview'
import { useEvaluations } from '../../hooks/useEvaluations'
import { useHackathons } from '../../hooks/useHackathons'
import { useTeams } from '../../hooks/useTeams'
import { useAuth } from '../../context/AuthContext'
import { useQueryParams } from '../../hooks/useQueryParams'
import { usePagination } from '../../hooks/usePagination'
import { RoleNames } from '../../utils/enums'
import ErrorAlert from '../../components/ErrorAlert'
import TableSkeleton from '../../components/TableSkeleton'
import PaginationControls from '../../components/PaginationControls'

export default function EvaluationsListPage() {
  const { t } = useTranslation()
  const { user } = useAuth()
  const { get, update } = useQueryParams()
  const hackathonId = get('hackathonId', '')
  const teamId = get('teamId', '')
  const { page, pageSize, setPage, setPageSize } = usePagination({ get, update })

  // PageSize: 100 (the API max) so these filter dropdowns aren't silently missing options.
  const { data: hackathons } = useHackathons({ PageSize: 100 })
  const { data: teams } = useTeams({ PageSize: 100 })
  const selectedHackathon = hackathons?.find((h) => String(h.id) === hackathonId) ?? null
  const selectedTeam = teams?.find((team) => String(team.id) === teamId) ?? null

  const filters = { Page: page, PageSize: pageSize }
  if (hackathonId) filters.HackathonId = hackathonId
  if (teamId) filters.TeamId = teamId

  const { data: evaluations, meta, loading, error } = useEvaluations(filters)

  function handleHackathonChange(option) {
    update({ hackathonId: option ? option.id : '', page: '' })
  }

  function handleTeamChange(option) {
    update({ teamId: option ? option.id : '', page: '' })
  }

  return (
    <div>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={2} flexWrap="wrap" gap={2}>
        <Typography variant="h4">{t('evaluations.list.title')}</Typography>
        {user?.role === RoleNames.Mentor && (
          <Button component={RouterLink} to="/evaluations/new" variant="contained" startIcon={<RateReviewIcon />}>
            {t('evaluations.list.evaluate')}
          </Button>
        )}
      </Box>

      <Box display="flex" flexWrap="wrap" gap={2} mb={3}>
        <Autocomplete
          options={hackathons ?? []}
          getOptionLabel={(option) => option.theme}
          isOptionEqualToValue={(option, value) => option.id === value.id}
          value={selectedHackathon}
          onChange={(e, option) => handleHackathonChange(option)}
          size="small"
          sx={{ minWidth: 220 }}
          renderInput={(params) => <TextField {...params} label={t('evaluations.list.hackathonFilter')} />}
        />
        <Autocomplete
          options={teams ?? []}
          getOptionLabel={(option) => option.name}
          isOptionEqualToValue={(option, value) => option.id === value.id}
          value={selectedTeam}
          onChange={(e, option) => handleTeamChange(option)}
          size="small"
          sx={{ minWidth: 220 }}
          renderInput={(params) => <TextField {...params} label={t('evaluations.list.teamFilter')} />}
        />
      </Box>

      <ErrorAlert error={error} />

      {loading && (
        <TableContainer><Table>
          <TableHead>
            <TableRow>
              <TableCell>{t('evaluations.list.table.hackathon')}</TableCell>
              <TableCell>{t('evaluations.list.table.team')}</TableCell>
              <TableCell>{t('evaluations.list.table.mentor')}</TableCell>
              <TableCell>{t('evaluations.criteria.innovation')}</TableCell>
              <TableCell>{t('evaluations.criteria.technical')}</TableCell>
              <TableCell>{t('evaluations.criteria.presentation')}</TableCell>
              <TableCell>{t('evaluations.criteria.pertinence')}</TableCell>
              <TableCell />
            </TableRow>
          </TableHead>
          <TableSkeleton columns={8} />
        </Table></TableContainer>
      )}

      {!loading && !error && (
        <TableContainer><Table>
          <TableHead>
            <TableRow>
              <TableCell>{t('evaluations.list.table.hackathon')}</TableCell>
              <TableCell>{t('evaluations.list.table.team')}</TableCell>
              <TableCell>{t('evaluations.list.table.mentor')}</TableCell>
              <TableCell>{t('evaluations.criteria.innovation')}</TableCell>
              <TableCell>{t('evaluations.criteria.technical')}</TableCell>
              <TableCell>{t('evaluations.criteria.presentation')}</TableCell>
              <TableCell>{t('evaluations.criteria.pertinence')}</TableCell>
              <TableCell />
            </TableRow>
          </TableHead>
          <TableBody>
            {evaluations?.map((ev) => (
              <TableRow key={ev.id}>
                <TableCell>{ev.hackathonTheme}</TableCell>
                <TableCell>{ev.teamName}</TableCell>
                <TableCell>{ev.mentorName}</TableCell>
                <TableCell>{ev.innovationScore}</TableCell>
                <TableCell>{ev.technicalQualityScore}</TableCell>
                <TableCell>{ev.presentationQualityScore}</TableCell>
                <TableCell>{ev.solutionPertinenceScore}</TableCell>
                <TableCell align="right">
                  <Button component={RouterLink} to={`/evaluations/${ev.id}`} size="small">
                    {t('common.view')}
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table></TableContainer>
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
