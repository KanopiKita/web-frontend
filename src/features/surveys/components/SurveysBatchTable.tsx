'use client'

import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Card from '@mui/material/Card'
import CardHeader from '@mui/material/CardHeader'
import Chip from '@mui/material/Chip'
import Table from '@mui/material/Table'
import TableBody from '@mui/material/TableBody'
import TableCell from '@mui/material/TableCell'
import TableContainer from '@mui/material/TableContainer'
import TableHead from '@mui/material/TableHead'
import TableRow from '@mui/material/TableRow'
import Typography from '@mui/material/Typography'

import type { SurveysBatchTableProps } from '../types'

const SurveysBatchTable = ({ surveys, onReview }: SurveysBatchTableProps) => {
  return (
    <Card sx={{ borderRadius: '16px', border: '1px solid #DFE7E0', maxWidth: '100%' }}>
      <CardHeader
        title={
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <Typography variant='h6' sx={{ fontWeight: 700 }}>
              Daftar Pengiriman Batch Survei
            </Typography>
            <Chip
              label={`${surveys.length} Batch Survei`}
              size='small'
              color='success'
              sx={{ fontWeight: 600 }}
            />
          </Box>
        }
      />
      <TableContainer sx={{ maxWidth: '100%', overflowX: 'auto' }}>
        <Table sx={{ minWidth: 700 }}>
          <TableHead>
            <TableRow>
              <TableCell>Batch ID & Tanggal</TableCell>
              <TableCell>Kawasan & Kode Tugas</TableCell>
              <TableCell>Surveyor</TableCell>
              <TableCell>Cakupan Pohon</TableCell>
              <TableCell>Status Review</TableCell>
              <TableCell align='right'>Aksi</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {surveys.map(item => (
              <TableRow key={item.id} hover>
                <TableCell>
                  <Typography variant='body2' sx={{ fontWeight: 700, color: '#176B4D' }}>
                    {item.batchId}
                  </Typography>
                  <Typography variant='caption' sx={{ color: 'text.secondary' }}>
                    {item.date} • {item.taskType}
                  </Typography>
                </TableCell>
                <TableCell>
                  <Typography variant='body2'>{item.area}</Typography>
                  <Typography variant='caption' sx={{ color: 'text.secondary' }}>
                    Penugasan: {item.assignmentCode}
                  </Typography>
                </TableCell>
                <TableCell>
                  <Typography variant='body2'>{item.surveyor}</Typography>
                </TableCell>
                <TableCell>
                  <Typography variant='body2' sx={{ fontWeight: 600 }}>
                    {item.totalTreesSubmitted ?? '-'} Pohon
                  </Typography>
                  <Typography variant='caption' sx={{ color: '#176B4D' }}>
                    Sampel: {item.treeCode}
                  </Typography>
                </TableCell>
                <TableCell>
                  {item.reviewStatus === 'APPROVED' && (
                    <Chip
                      label='Disetujui'
                      size='small'
                      sx={{ bgcolor: '#E7F3EC', color: '#21865B', fontWeight: 600 }}
                    />
                  )}
                  {item.reviewStatus === 'REVISION_REQUIRED' && (
                    <Chip
                      label='Butuh Revisi'
                      size='small'
                      sx={{ bgcolor: '#FDECEC', color: '#D94B4B', fontWeight: 600 }}
                    />
                  )}
                  {(item.reviewStatus === 'UNDER_REVIEW' || item.reviewStatus === 'SUBMITTED') && (
                    <Chip
                      label='Menunggu Review'
                      size='small'
                      sx={{ bgcolor: '#FEF6E6', color: '#D99A25', fontWeight: 600 }}
                    />
                  )}
                </TableCell>
                <TableCell align='right'>
                  <Button
                    variant='outlined'
                    size='small'
                    onClick={() => onReview(item)}
                    sx={{ borderColor: '#176B4D', color: '#176B4D', fontWeight: 600 }}
                  >
                    Detail & Review
                  </Button>
                </TableCell>
              </TableRow>
            ))}
            {surveys.length === 0 && (
              <TableRow>
                <TableCell colSpan={6}>
                  <Typography
                    variant='body2'
                    sx={{ color: 'text.secondary', py: 2, textAlign: 'center' }}
                  >
                    Belum ada batch survei.
                  </Typography>
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </TableContainer>
    </Card>
  )
}

export default SurveysBatchTable
