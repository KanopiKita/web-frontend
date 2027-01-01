'use client'

import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'

import Alert from '@mui/material/Alert'
import Button from '@mui/material/Button'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogTitle from '@mui/material/DialogTitle'
import LinearProgress from '@mui/material/LinearProgress'
import MenuItem from '@mui/material/MenuItem'
import Stack from '@mui/material/Stack'
import Table from '@mui/material/Table'
import TableBody from '@mui/material/TableBody'
import TableCell from '@mui/material/TableCell'
import TableContainer from '@mui/material/TableContainer'
import TableHead from '@mui/material/TableHead'
import TablePagination from '@mui/material/TablePagination'
import TableRow from '@mui/material/TableRow'
import TextField from '@mui/material/TextField'

import { areasApi } from '../api'
import { areaError } from '../errors'
import { useAreaMeasurements } from '../hooks/useAreaDetail'
import type { MeasurementHistoryProps } from '../types'

function reading(current: number | string | null, previous?: number | string | null) {
  if (current === null) return '—'
  return previous == null || previous === current ? current : `${previous} → ${current}`
}

export default function MeasurementHistory({ areaId, trees }: MeasurementHistoryProps) {
  const [page, setPage] = useState(0)
  const [treeId, setTreeId] = useState('')
  const [evidenceId, setEvidenceId] = useState<string | null>(null)
  const measurements = useAreaMeasurements(areaId, treeId, page + 1)
  const evidence = useQuery({
    queryKey: ['area-measurement-evidence', evidenceId],
    queryFn: () => areasApi.measurementEvidence(evidenceId ?? ''),
    enabled: evidenceId !== null,
    staleTime: 0,
    gcTime: 0,
    retry: false
  })

  return (
    <Stack spacing={2}>
      {trees.length > 0 && (
        <TextField select label='Pohon' value={treeId} size='small' sx={{ alignSelf: 'flex-start', minWidth: 200 }}
          onChange={event => {
            setTreeId(event.target.value)
            setPage(0)
          }}>
          <MenuItem value=''>Semua pohon</MenuItem>
          {trees.map(tree => <MenuItem key={tree.id} value={tree.id}>{tree.treeCode}</MenuItem>)}
        </TextField>
      )}
      {measurements.isPending && <LinearProgress aria-label='Memuat riwayat pengukuran' />}
      {measurements.isError && <Alert severity='error'>{areaError(measurements.error)}</Alert>}
      {measurements.data && (
        <>
          {measurements.data.data.length === 0 && <Alert severity='info'>Belum ada pengukuran pohon.</Alert>}
          {measurements.data.data.length > 0 && (
            <TableContainer>
              <Table size='small'>
                <TableHead>
                  <TableRow>
                    {['Tanggal', 'Pohon', 'Tinggi (m)', 'Diameter (cm)', 'Kondisi', 'Sumber', 'Catatan & bukti'].map(label =>
                      <TableCell key={label}>{label}</TableCell>
                    )}
                  </TableRow>
                </TableHead>
                <TableBody>
                  {measurements.data.data.map(row => (
                    <TableRow key={row.id}>
                      <TableCell>{new Date(row.measured_at).toLocaleString('id-ID')}</TableCell>
                      <TableCell>{row.tree?.tree_code ?? row.tree_id}</TableCell>
                      <TableCell>{reading(row.height_m, row.previous?.height_m)}</TableCell>
                      <TableCell>{reading(row.dbh_cm, row.previous?.dbh_cm)}</TableCell>
                      <TableCell>{reading(row.health_status, row.previous?.health_status)}</TableCell>
                      <TableCell>{row.submitted_by ?? (row.submission_id ? 'Survei' : 'Manual')}</TableCell>
                      <TableCell>
                        {row.notes && <div>{row.notes}</div>}
                        {row.fertilized && <div>Pupuk</div>}
                        {row.watered && <div>Siram</div>}
                        {row.photo_url && /^https?:\/\//i.test(row.photo_url) && (
                          <Button size='small' href={row.photo_url} target='_blank' rel='noopener noreferrer'>Foto</Button>
                        )}
                        {row.evidence_ids?.map((id, index) => (
                          <Button key={id} size='small' onClick={() => setEvidenceId(id)}>Bukti {index + 1}</Button>
                        ))}
                        {!row.notes && !row.fertilized && !row.watered && !row.photo_url && !row.evidence_ids?.length && '—'}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          )}
          <TablePagination component='div' page={page} onPageChange={(_, next) => setPage(next)}
            labelDisplayedRows={({ from, to, count }) => `${from}–${to} dari ${count}`}
            rowsPerPage={25} rowsPerPageOptions={[]} count={measurements.data.meta.total ?? 0} />
        </>
      )}
      <Dialog open={Boolean(evidenceId)} onClose={() => setEvidenceId(null)}>
        <DialogTitle>Foto pengukuran</DialogTitle>
        <DialogContent>
          {evidence.isPending && <LinearProgress />}
          {evidence.isError && <Alert severity='error'>{areaError(evidence.error)}</Alert>}
          {evidence.data && <Button href={evidence.data.url} target='_blank' rel='noopener noreferrer'>Buka foto</Button>}
        </DialogContent>
        <DialogActions><Button onClick={() => setEvidenceId(null)}>Tutup</Button></DialogActions>
      </Dialog>
    </Stack>
  )
}
