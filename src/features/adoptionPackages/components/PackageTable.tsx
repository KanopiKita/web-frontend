'use client'

import { useState } from 'react'

import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Chip from '@mui/material/Chip'
import CircularProgress from '@mui/material/CircularProgress'
import IconButton from '@mui/material/IconButton'
import Table from '@mui/material/Table'
import TableBody from '@mui/material/TableBody'
import TableCell from '@mui/material/TableCell'
import TableContainer from '@mui/material/TableContainer'
import TableHead from '@mui/material/TableHead'
import TableRow from '@mui/material/TableRow'
import Tooltip from '@mui/material/Tooltip'
import Typography from '@mui/material/Typography'

import Can from '@/features/access/components/Can'
import { formatRupiah } from '../lib'
import type { AdoptionPackageDto, PackageTableProps } from '../types'

export default function PackageTable({ rows, loading, error, pending, onEdit, onDelete, onReorder }: PackageTableProps) {
  const [dragId, setDragId] = useState<string | null>(null)

  const moveRow = (targetIndex: number) => {
    if (!dragId || pending) return
    const fromIndex = rows.findIndex(row => row.id === dragId)
    if (fromIndex < 0 || fromIndex === targetIndex) return

    const next = [...rows]
    const [moved] = next.splice(fromIndex, 1)
    next.splice(targetIndex, 0, moved)
    onReorder(next)
    setDragId(null)
  }

  return (
    <TableContainer sx={{ maxWidth: '100%', overflowX: 'auto' }}>
      <Table sx={{ minWidth: 980 }} aria-label='Daftar paket adopsi'>
        <TableHead sx={{ bgcolor: 'action.hover' }}>
          <TableRow>
            <TableCell width={54}>Urutan</TableCell>
            <TableCell>Paket</TableCell>
            <TableCell>Harga</TableCell>
            <TableCell>Benefit</TableCell>
            <TableCell>Nama Sertifikat</TableCell>
            <TableCell>Status</TableCell>
            <TableCell align='right'>Aksi</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {loading ? (
            <TableRow>
              <TableCell colSpan={7} align='center' sx={{ py: 6 }}>
                <CircularProgress size={30} sx={{ color: '#176B4D', mb: 1 }} />
                <Typography variant='body2' color='text.secondary'>
                  Memuat paket adopsi...
                </Typography>
              </TableCell>
            </TableRow>
          ) : error ? (
            <TableRow>
              <TableCell colSpan={7} sx={{ py: 3 }}>
                <Alert severity='error'>{error}</Alert>
              </TableCell>
            </TableRow>
          ) : rows.length === 0 ? (
            <TableRow>
              <TableCell colSpan={7} align='center' sx={{ py: 6 }}>
                <Typography variant='body2' color='text.secondary'>
                  Belum ada paket adopsi.
                </Typography>
              </TableCell>
            </TableRow>
          ) : (
            rows.map((row: AdoptionPackageDto, index) => (
              <TableRow
                key={row.id}
                hover
                draggable={!pending}
                onDragStart={() => setDragId(row.id)}
                onDragEnd={() => setDragId(null)}
                onDragOver={event => event.preventDefault()}
                onDrop={event => {
                  event.preventDefault()
                  moveRow(index)
                }}
                sx={{
                  opacity: dragId === row.id ? 0.45 : 1,
                  cursor: pending ? 'default' : 'grab',
                  '&:active': { cursor: 'grabbing' }
                }}
              >
                <TableCell>
                  <Tooltip title='Tarik untuk mengubah urutan'>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, color: 'text.disabled' }}>
                      <i className='ri-drag-move-2-line' style={{ fontSize: '1.2rem' }} />
                      <Typography variant='caption'>{index + 1}</Typography>
                    </Box>
                  </Tooltip>
                </TableCell>
                <TableCell>
                  <Typography variant='body2' sx={{ fontWeight: 700 }}>
                    {row.name}
                  </Typography>
                  <Typography variant='caption' color='text.secondary'>
                    {row.description || 'Tanpa deskripsi'} · 1 pohon per order
                  </Typography>
                </TableCell>
                <TableCell>
                  <Typography variant='body2' sx={{ fontWeight: 800, color: '#176B4D' }}>
                    {formatRupiah(row.amount)}
                  </Typography>
                </TableCell>
                <TableCell>
                  <Box sx={{ display: 'flex', gap: 0.5, flexWrap: 'wrap', maxWidth: 380 }}>
                    {row.benefits.length ? (
                      row.benefits.map((benefit, benefitIndex) => (
                        <Chip key={`${benefit}-${benefitIndex}`} label={benefit} size='small' variant='outlined' />
                      ))
                    ) : (
                      <Typography variant='caption' color='text.secondary'>
                        Belum ada benefit.
                      </Typography>
                    )}
                  </Box>
                </TableCell>
                <TableCell>{row.minNames}–{row.maxNames} orang</TableCell>
                <TableCell>
                  <Chip label={row.active ? 'Aktif' : 'Nonaktif'} size='small' color={row.active ? 'success' : 'default'} />
                </TableCell>
                <TableCell align='right'>
                  <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 0.5 }}>
                    <Can permission='packages.update'>
                      <Tooltip title='Edit paket'>
                        <IconButton size='small' disabled={pending} onClick={() => onEdit(row)}>
                          <i className='ri-edit-line' />
                        </IconButton>
                      </Tooltip>
                    </Can>
                    <Can permission='packages.delete'>
                      <Tooltip title='Hapus / nonaktifkan paket'>
                        <IconButton size='small' color='error' disabled={pending} onClick={() => onDelete(row)}>
                          <i className='ri-delete-bin-line' />
                        </IconButton>
                      </Tooltip>
                    </Can>
                  </Box>
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </TableContainer>
  )
}
