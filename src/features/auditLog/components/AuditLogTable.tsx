import Card from '@mui/material/Card'
import CardHeader from '@mui/material/CardHeader'
import Chip from '@mui/material/Chip'
import CircularProgress from '@mui/material/CircularProgress'
import Table from '@mui/material/Table'
import TableBody from '@mui/material/TableBody'
import TableCell from '@mui/material/TableCell'
import TableContainer from '@mui/material/TableContainer'
import TableHead from '@mui/material/TableHead'
import TableRow from '@mui/material/TableRow'
import Typography from '@mui/material/Typography'

import { getAuditStatusPalette } from '../lib'
import type { AuditLogTableProps } from '../types'

const AuditLogTable = ({ events, loading }: AuditLogTableProps) => {
  return (
    <Card sx={{ borderRadius: '16px', border: '1px solid #DFE7E0', height: '100%' }}>
      <CardHeader
        title={<Typography variant='h6' sx={{ fontWeight: 700 }}>Tabel Rekaman Audit Sistem</Typography>}
      />
      <TableContainer>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>ID & Waktu</TableCell>
              <TableCell>Aktor & Role</TableCell>
              <TableCell>Rincian Aktivitas</TableCell>
              <TableCell align='right'>Status</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={4} align='center' sx={{ py: 6 }}>
                  <CircularProgress size={28} sx={{ color: '#176B4D' }} />
                </TableCell>
              </TableRow>
            ) : (
              events.map(event => {
                const palette = getAuditStatusPalette(event.status)

                return (
                  <TableRow key={event.id} hover>
                    <TableCell>
                      <Typography variant='body2' sx={{ fontWeight: 700, color: '#176B4D' }}>
                        {event.id}
                      </Typography>
                      <Typography variant='caption' sx={{ color: 'text.secondary' }}>
                        {event.timestamp}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant='body2' sx={{ fontWeight: 600 }}>
                        {event.actor}
                      </Typography>
                      <Chip
                        label={event.role}
                        size='small'
                        sx={{ height: 18, fontSize: '0.62rem', bgcolor: '#F0F0F0', fontWeight: 700 }}
                      />
                    </TableCell>
                    <TableCell>
                      <Typography variant='body2' sx={{ color: 'text.primary' }}>
                        {event.action}
                      </Typography>
                      <Typography variant='caption' sx={{ color: '#176B4D', fontWeight: 600 }}>
                        {event.target}
                      </Typography>
                    </TableCell>
                    <TableCell align='right'>
                      <Chip
                        label={event.status}
                        size='small'
                        sx={{
                          bgcolor: palette.chipBackground,
                          color: palette.chipColor,
                          fontWeight: 700
                        }}
                      />
                    </TableCell>
                  </TableRow>
                )
              })
            )}
          </TableBody>
        </Table>
      </TableContainer>
    </Card>
  )
}

export default AuditLogTable
