import { Link as RouterLink } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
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
import Link from '@mui/material/Link'
import FormControlLabel from '@mui/material/FormControlLabel'
import Checkbox from '@mui/material/Checkbox'
import UploadFileIcon from '@mui/icons-material/UploadFile'
import { useSubmissions } from '../../hooks/useSubmissions'
import { useTeams } from '../../hooks/useTeams'
import { useAuth } from '../../context/AuthContext'
import { useQueryParams } from '../../hooks/useQueryParams'
import { useDebouncedValue } from '../../hooks/useDebouncedValue'
import { usePagination } from '../../hooks/usePagination'
import { RoleNames } from '../../utils/enums'
import ErrorAlert from '../../components/ErrorAlert'
import TableSkeleton from '../../components/TableSkeleton'
import PaginationControls from '../../components/PaginationControls'

export default function SubmissionsListPage() {
  const { t } = useTranslation()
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

  const filters = {}
  if (debouncedQuery) filters.Query = debouncedQuery
  // The API has no per-team filter for submissions, so "only mine" is applied
  // client-side. When it's on, fetch a large unfiltered batch (capped at the
  // API max) and paginate the filtered subset ourselves; when it's off, the
  // server does the real pagination directly.
  if (onlyMine) {
    filters.PageSize = 100
  } else {
    filters.Page = page
    filters.PageSize = pageSize
  }

  const { data: submissions, meta, loading, error } = useSubmissions(filters)
  const { data: myTeams } = useTeams({ MemberId: user?.id }, isAuthenticated)
  const myTeamIds = new Set((myTeams ?? []).map((team) => team.id))

  const filteredSubmissions =
    isAuthenticated && onlyMine ? (submissions ?? []).filter((s) => myTeamIds.has(s.teamId)) : submissions

  const visibleSubmissions = onlyMine
    ? filteredSubmissions?.slice((page - 1) * pageSize, page * pageSize)
    : filteredSubmissions

  const effectiveMeta = onlyMine
    ? {
        total: filteredSubmissions?.length ?? 0,
        totalPages: Math.max(1, Math.ceil((filteredSubmissions?.length ?? 0) / pageSize)),
      }
    : meta

  function handleQueryChange(value) {
    update({ query: value, page: '' })
  }

  function handleOnlyMineChange(checked) {
    update({ onlyMine: checked ? '1' : '0', page: '' })
  }

  return (
    <div>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={2} flexWrap="wrap" gap={2}>
        <Typography variant="h4">{t('submissions.list.title')}</Typography>
        {!isAdmin && !isMentor && (
          <Button component={RouterLink} to="/submissions/new" variant="contained" startIcon={<UploadFileIcon />}>
            {t('submissions.list.submit')}
          </Button>
        )}
      </Box>

      <Box display="flex" flexWrap="wrap" alignItems="center" gap={2} mb={3}>
        <TextField
          label={t('submissions.list.search')}
          value={query}
          onChange={(e) => handleQueryChange(e.target.value)}
          size="small"
        />
        {isAuthenticated && (
          <FormControlLabel
            control={<Checkbox checked={onlyMine} onChange={(e) => handleOnlyMineChange(e.target.checked)} />}
            label={t('submissions.list.onlyMine')}
          />
        )}
      </Box>

      <ErrorAlert error={error} />

      {loading && (
        <TableContainer><Table>
          <TableHead>
            <TableRow>
              <TableCell>{t('submissions.list.table.title')}</TableCell>
              <TableCell>{t('submissions.list.table.team')}</TableCell>
              <TableCell>{t('submissions.list.table.hackathon')}</TableCell>
              <TableCell>{t('submissions.list.table.url')}</TableCell>
              <TableCell />
            </TableRow>
          </TableHead>
          <TableSkeleton columns={5} />
        </Table></TableContainer>
      )}

      {!loading && !error && (
        <>
          {visibleSubmissions?.length === 0 && (
            <Typography color="text.secondary" sx={{ mb: 2 }}>
              {onlyMine ? t('submissions.list.noSubmissionsOnlyMine') : t('submissions.list.noSubmissionsSearch')}
            </Typography>
          )}
          <TableContainer><Table>
            <TableHead>
              <TableRow>
                <TableCell>{t('submissions.list.table.title')}</TableCell>
                <TableCell>{t('submissions.list.table.team')}</TableCell>
                <TableCell>{t('submissions.list.table.hackathon')}</TableCell>
                <TableCell>{t('submissions.list.table.url')}</TableCell>
                <TableCell />
              </TableRow>
            </TableHead>
            <TableBody>
              {visibleSubmissions?.map((s) => (
                <TableRow key={s.id}>
                  <TableCell sx={{ maxWidth: 280 }}>
                    <Typography variant="body2" sx={{ fontWeight: 500 }}>{s.title}</Typography>
                    {s.description && (
                      <Typography variant="caption" color="text.disabled" noWrap component="div" title={s.description}>
                        {s.description}
                      </Typography>
                    )}
                  </TableCell>
                  <TableCell>
                    <Link component={RouterLink} to={`/teams/${s.teamId}`}>
                      {t('common.teamHash', { id: s.teamId })}
                    </Link>
                  </TableCell>
                  <TableCell>
                    <Link component={RouterLink} to={`/hackathons/${s.hackathonId}`}>
                      {t('common.hackathonHash', { id: s.hackathonId })}
                    </Link>
                  </TableCell>
                  <TableCell sx={{ maxWidth: 240, wordBreak: 'break-all' }}>
                    <Link href={s.url} target="_blank" rel="noopener noreferrer">
                      {s.url}
                    </Link>
                  </TableCell>
                  <TableCell align="right">
                    <Button component={RouterLink} to={`/submissions/${s.id}`} size="small">
                      {t('common.view')}
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table></TableContainer>

          <PaginationControls
            page={page}
            pageSize={pageSize}
            meta={effectiveMeta}
            onPageChange={setPage}
            onPageSizeChange={setPageSize}
          />
        </>
      )}
    </div>
  )
}
