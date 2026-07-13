import Box from './Box'
import Pagination from '@mui/material/Pagination'
import TextField from '@mui/material/TextField'
import MenuItem from '@mui/material/MenuItem'
import Typography from '@mui/material/Typography'

// Page sizes offered in the UI — all within the API's accepted 1-100 range.
const PAGE_SIZE_OPTIONS = [10, 20, 50, 100]

export default function PaginationControls({ page, pageSize, meta, onPageChange, onPageSizeChange }) {
  if (!meta || meta.total === 0) return null

  const start = (page - 1) * pageSize + 1
  const end = Math.min(page * pageSize, meta.total)

  return (
    <Box display="flex" flexWrap="wrap" justifyContent="space-between" alignItems="center" gap={2} mt={3}>
      <Typography variant="body2" color="text.secondary">
        {start}–{end} of {meta.total}
      </Typography>
      <Box display="flex" flexWrap="wrap" alignItems="center" gap={2}>
        <TextField
          select
          label="Per page"
          size="small"
          value={pageSize}
          onChange={(e) => onPageSizeChange(Number(e.target.value))}
          sx={{ minWidth: 100 }}
        >
          {PAGE_SIZE_OPTIONS.map((n) => (
            <MenuItem key={n} value={n}>
              {n}
            </MenuItem>
          ))}
        </TextField>
        <Pagination
          page={page}
          count={Math.max(1, meta.totalPages)}
          onChange={(e, value) => onPageChange(value)}
          color="primary"
        />
      </Box>
    </Box>
  )
}
