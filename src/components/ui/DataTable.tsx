import Alert from '@mui/material/Alert'
import CircularProgress from '@mui/material/CircularProgress'
import Table from '@mui/material/Table'
import TableBody from '@mui/material/TableBody'
import TableCell from '@mui/material/TableCell'
import TableContainer from '@mui/material/TableContainer'
import TableHead from '@mui/material/TableHead'
import TableRow from '@mui/material/TableRow'
import Typography from '@mui/material/Typography'

import type { DataTableProps } from './types'

function DataTable<T>({
  rows,
  columns,
  getRowId,
  loading = false,
  error = null,
  emptyMessage = 'Tidak ada data.',
  minWidth = 700,
  ariaLabel
}: DataTableProps<T>) {
  const columnCount = Math.max(columns.length, 1)

  return (
    <TableContainer sx={{ maxWidth: '100%', overflowX: 'auto' }}>
      <Table sx={{ minWidth }} aria-label={ariaLabel}>
        <TableHead sx={{ bgcolor: 'action.hover' }}>
          <TableRow>
            {columns.map(column => (
              <TableCell
                key={column.id}
                align={column.align}
                sx={{ fontWeight: 600, width: column.width }}
              >
                {column.header}
              </TableCell>
            ))}
          </TableRow>
        </TableHead>

        <TableBody>
          {loading ? (
            <TableRow>
              <TableCell colSpan={columnCount} align='center' sx={{ py: 6 }}>
                <CircularProgress size={32} sx={{ color: '#176B4D', mb: 1 }} />
                <Typography variant='body2' sx={{ color: 'text.secondary' }}>
                  Memuat data...
                </Typography>
              </TableCell>
            </TableRow>
          ) : error ? (
            <TableRow>
              <TableCell colSpan={columnCount} sx={{ py: 3 }}>
                <Alert severity='error'>{error}</Alert>
              </TableCell>
            </TableRow>
          ) : rows.length === 0 ? (
            <TableRow>
              <TableCell colSpan={columnCount} align='center' sx={{ py: 6 }}>
                <Typography variant='body2' sx={{ color: 'text.secondary' }}>
                  {emptyMessage}
                </Typography>
              </TableCell>
            </TableRow>
          ) : (
            rows.map(row => (
              <TableRow key={getRowId(row)} hover>
                {columns.map(column => (
                  <TableCell key={column.id} align={column.align}>
                    {column.cell(row)}
                  </TableCell>
                ))}
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </TableContainer>
  )
}

export default DataTable
