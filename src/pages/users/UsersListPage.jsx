import { useState } from 'react'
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
import AddIcon from '@mui/icons-material/Add'
import EditIcon from '@mui/icons-material/Edit'
import DeleteIcon from '@mui/icons-material/Delete'
import { useUsers } from '../../hooks/useUsers'
import { deleteUser } from '../../api/users'
import { useQueryParams } from '../../hooks/useQueryParams'
import { useDebouncedValue } from '../../hooks/useDebouncedValue'
import { usePagination } from '../../hooks/usePagination'
import { RoleNames } from '../../utils/enums'
import ErrorAlert from '../../components/ErrorAlert'
import ConfirmDialog from '../../components/ConfirmDialog'
import TableSkeleton from '../../components/TableSkeleton'
import PaginationControls from '../../components/PaginationControls'
import { useSnackbar } from '../../context/SnackbarContext'

export default function UsersListPage() {
  const { t } = useTranslation()
  const { showSuccess, showError } = useSnackbar()
  const { get, update } = useQueryParams()
  const name = get('name', '')
  const role = get('role', '')
  const debouncedName = useDebouncedValue(name)
  const { page, pageSize, setPage, setPageSize } = usePagination({ get, update })

  const filters = { Page: page, PageSize: pageSize }
  if (debouncedName) filters.Name = debouncedName
  if (role) filters.Role = role

  const { data: users, meta, loading, error, refetch } = useUsers(filters)
  const [deleteTarget, setDeleteTarget] = useState(null)

  function handleNameChange(value) {
    update({ name: value, page: '' })
  }

  function handleRoleChange(value) {
    update({ role: value, page: '' })
  }

  async function handleDeleteConfirm() {
    const target = deleteTarget
    setDeleteTarget(null)
    try {
      await deleteUser(target.id)
      showSuccess(t('users.list.deleted', { displayName: target.displayName }))
      refetch()
    } catch (err) {
      showError(err.message)
    }
  }

  return (
    <div>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={2} flexWrap="wrap" gap={2}>
        <Typography variant="h4">{t('users.list.title')}</Typography>
        <Button component={RouterLink} to="/users/new" variant="contained" startIcon={<AddIcon />}>
          {t('users.list.newUser')}
        </Button>
      </Box>

      <Box display="flex" flexWrap="wrap" gap={2} mb={3}>
        <TextField
          label={t('users.list.name')}
          value={name}
          onChange={(e) => handleNameChange(e.target.value)}
          size="small"
        />
        <TextField
          select
          label={t('users.list.role')}
          value={role}
          onChange={(e) => handleRoleChange(e.target.value)}
          size="small"
          sx={{ minWidth: 150 }}
        >
          <MenuItem value="">{t('common.all')}</MenuItem>
          {Object.values(RoleNames).map((r) => (
            <MenuItem key={r} value={r}>
              {t(`enums.roles.${r}`)}
            </MenuItem>
          ))}
        </TextField>
      </Box>

      <ErrorAlert error={error} sx={{ mb: 2 }} />

      {loading && (
        <TableContainer><Table>
          <TableHead>
            <TableRow>
              <TableCell>{t('users.list.table.username')}</TableCell>
              <TableCell>{t('users.list.table.displayName')}</TableCell>
              <TableCell>{t('users.list.table.role')}</TableCell>
              <TableCell align="right" />
            </TableRow>
          </TableHead>
          <TableSkeleton columns={4} />
        </Table></TableContainer>
      )}

      {!loading && !error && (
        <TableContainer><Table>
          <TableHead>
            <TableRow>
              <TableCell>{t('users.list.table.username')}</TableCell>
              <TableCell>{t('users.list.table.displayName')}</TableCell>
              <TableCell>{t('users.list.table.role')}</TableCell>
              <TableCell align="right" />
            </TableRow>
          </TableHead>
          <TableBody>
            {users?.map((u) => (
              <TableRow key={u.id}>
                <TableCell>{u.userName}</TableCell>
                <TableCell>{u.displayName}</TableCell>
                <TableCell>{t(`enums.roles.${u.role}`)}</TableCell>
                <TableCell align="right">
                  <Button
                    component={RouterLink}
                    to={`/users/${u.id}/edit`}
                    size="small"
                    startIcon={<EditIcon fontSize="small" />}
                  >
                    {t('common.edit')}
                  </Button>
                  <Button
                    size="small"
                    color="error"
                    onClick={() => setDeleteTarget(u)}
                    startIcon={<DeleteIcon fontSize="small" />}
                  >
                    {t('common.delete')}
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

      <ConfirmDialog
        open={!!deleteTarget}
        title={t('users.list.deleteDialog.title')}
        description={t('users.list.deleteDialog.description', { displayName: deleteTarget?.displayName })}
        confirmLabel={t('common.delete')}
        confirmColor="error"
        onConfirm={handleDeleteConfirm}
        onClose={() => setDeleteTarget(null)}
      />
    </div>
  )
}
