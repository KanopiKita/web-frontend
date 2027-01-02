'use client'

import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'

import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Chip from '@mui/material/Chip'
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
import Tooltip from '@mui/material/Tooltip'
import Typography from '@mui/material/Typography'

import { areasApi } from '../api'
import { areaError } from '../errors'
import { useAreaMeasurements } from '../hooks/useAreaDetail'
import type { AreaMeasurement, MeasurementHistoryProps } from '../types'

const HEALTH_LABELS: Record<string, string> = {
  HEALTHY: 'Sehat',
  ATTENTION: 'Butuh Perhatian',
  UNHEALTHY: 'Tidak Sehat',
  CRITICAL: 'Kritis',
  UNASSESSED: 'Belum Dinilai'
}

const HEALTH_COLORS: Record<string, 'success' | 'warning' | 'error' | 'default'> = {
  HEALTHY: 'success',
  ATTENTION: 'warning',
  UNHEALTHY: 'error',
  CRITICAL: 'error',
  UNASSESSED: 'default'
}

function healthLabel(value?: string | null) {
  if (!value) return '—'
  return HEALTH_LABELS[value] ?? value
}

function formatMeasurementDate(value: string) {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return { date: value, time: '' }
  return {
    date: date.toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' }),
    time: date.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })
  }
}

function formatReading(value: number | string | null) {
  if (value === null || value === undefined || value === '') return '—'
  const numeric = Number(value)
  if (!Number.isFinite(numeric)) return String(value)
  return numeric.toLocaleString('id-ID', { maximumFractionDigits: 2 })
}

function changed(current: number | string | null, previous?: number | string | null) {
  if (current === null || current === undefined || current === '') return false
  if (previous === null || previous === undefined || previous === '') return false
  return String(current) !== String(previous)
}

function MeasurementValue({
  current,
  previous,
  unit
}: {
  current: number | string | null
  previous?: number | string | null
  unit?: string
}) {
  return (
    <Box>
      <Typography variant='body2' sx={{ fontWeight: 600, whiteSpace: 'nowrap' }}>
        {formatReading(current)}
        {unit && current !== null && current !== '' ? ` ${unit}` : ''}
      </Typography>
      {changed(current, previous) && (
        <Typography variant='caption' color='text.secondary' sx={{ whiteSpace: 'nowrap' }}>
          Sebelumnya: {formatReading(previous ?? null)}
          {unit ? ` ${unit}` : ''}
        </Typography>
      )}
    </Box>
  )
}

export default function MeasurementHistory({ areaId, trees }: MeasurementHistoryProps) {
  const [page, setPage] = useState(0)
  const [treeId, setTreeId] = useState('')
  const [evidenceId, setEvidenceId] = useState<string | null>(null)
  const [detailRow, setDetailRow] = useState<AreaMeasurement | null>(null)
  const measurements = useAreaMeasurements(areaId, treeId, page + 1)
  const evidence = useQuery({
    queryKey: ['area-measurement-evidence', evidenceId],
    queryFn: () => areasApi.measurementEvidence(evidenceId ?? ''),
    enabled: evidenceId !== null,
    staleTime: 0,
    gcTime: 0,
    retry: false
  })

  const detailDate = detailRow ? formatMeasurementDate(detailRow.measured_at) : null

  return (
    <Stack spacing={2}>
      <Box sx={{ border: '1px solid', borderColor: 'divider', borderRadius: 2, overflow: 'hidden' }}>
        <Box
          sx={{
            p: 2,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 2,
            flexWrap: 'wrap',
            borderBottom: '1px solid',
            borderColor: 'divider'
          }}
        >
          {trees.length > 0 ? (
            <TextField
              select
              size='small'
              label='Filter Pohon'
              value={treeId}
              sx={{ minWidth: 220 }}
              onChange={event => {
                setTreeId(event.target.value)
                setPage(0)
              }}
            >
              <MenuItem value=''>Semua pohon</MenuItem>
              {trees.map(tree => (
                <MenuItem key={tree.id} value={tree.id}>
                  {tree.treeCode}
                </MenuItem>
              ))}
            </TextField>
          ) : (
            <Typography variant='body2' color='text.secondary'>
              Belum ada pohon terdaftar.
            </Typography>
          )}
          {measurements.data?.meta.total != null && (
            <Chip size='small' variant='outlined' label={`${measurements.data.meta.total} pengukuran`} />
          )}
        </Box>

        {measurements.isPending && <LinearProgress aria-label='Memuat riwayat pengukuran' />}
        {measurements.isError && (
          <Alert severity='error' sx={{ m: 2 }}>
            {areaError(measurements.error)}
          </Alert>
        )}

        {measurements.data && (
          <>
            {measurements.data.data.length === 0 && (
              <Alert severity='info' sx={{ m: 2 }}>
                Belum ada pengukuran pohon.
              </Alert>
            )}
            {measurements.data.data.length > 0 && (
              <>
                <TableContainer>
                  <Table size='small' sx={{ minWidth: 980 }}>
                    <TableHead sx={{ bgcolor: 'action.hover' }}>
                      <TableRow>
                        <TableCell sx={{ fontWeight: 700 }}>Tanggal</TableCell>
                        <TableCell sx={{ fontWeight: 700 }}>Pohon</TableCell>
                        <TableCell sx={{ fontWeight: 700 }}>Tinggi</TableCell>
                        <TableCell sx={{ fontWeight: 700 }}>Diameter</TableCell>
                        <TableCell sx={{ fontWeight: 700 }}>Kondisi</TableCell>
                        <TableCell sx={{ fontWeight: 700 }}>Sumber</TableCell>
                        <TableCell sx={{ fontWeight: 700 }}>Catatan & Bukti</TableCell>
                        <TableCell sx={{ fontWeight: 700 }} align='right'>
                          Aksi
                        </TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {measurements.data.data.map(row => {
                        const formatted = formatMeasurementDate(row.measured_at)
                        const evidenceCount = row.evidence_ids?.length ?? 0
                        const hasAttachment =
                          Boolean(row.notes) ||
                          row.fertilized ||
                          row.watered ||
                          Boolean(row.photo_url) ||
                          evidenceCount > 0

                        return (
                          <TableRow key={row.id} hover>
                            <TableCell sx={{ whiteSpace: 'nowrap', verticalAlign: 'top' }}>
                              <Typography variant='body2' sx={{ fontWeight: 600 }}>
                                {formatted.date}
                              </Typography>
                              <Typography variant='caption' color='text.secondary'>
                                {formatted.time}
                              </Typography>
                            </TableCell>
                            <TableCell sx={{ whiteSpace: 'nowrap', verticalAlign: 'top' }}>
                              <Typography variant='body2' sx={{ fontWeight: 600 }}>
                                {row.tree?.tree_code ?? row.tree_id}
                              </Typography>
                              {(row.tree?.local_name || row.tree?.scientific_name) && (
                                <Typography variant='caption' color='text.secondary' display='block'>
                                  {row.tree?.local_name || row.tree?.scientific_name}
                                </Typography>
                              )}
                            </TableCell>
                            <TableCell sx={{ verticalAlign: 'top' }}>
                              <MeasurementValue
                                current={row.height_m}
                                previous={row.previous?.height_m}
                                unit='m'
                              />
                            </TableCell>
                            <TableCell sx={{ verticalAlign: 'top' }}>
                              <MeasurementValue
                                current={row.dbh_cm}
                                previous={row.previous?.dbh_cm}
                                unit='cm'
                              />
                            </TableCell>
                            <TableCell sx={{ verticalAlign: 'top' }}>
                              <Stack spacing={0.5} alignItems='flex-start'>
                                <Chip
                                  size='small'
                                  label={healthLabel(row.health_status)}
                                  color={HEALTH_COLORS[row.health_status ?? ''] || 'default'}
                                  sx={{ fontWeight: 600 }}
                                />
                                {changed(row.health_status, row.previous?.health_status) && (
                                  <Typography variant='caption' color='text.secondary'>
                                    Sebelumnya: {healthLabel(row.previous?.health_status)}
                                  </Typography>
                                )}
                              </Stack>
                            </TableCell>
                            <TableCell sx={{ verticalAlign: 'top', whiteSpace: 'nowrap' }}>
                              <Typography variant='body2'>
                                {row.submitted_by ?? (row.submission_id ? 'Survei' : 'Manual')}
                              </Typography>
                            </TableCell>
                            <TableCell sx={{ verticalAlign: 'top', maxWidth: 260 }}>
                              {!hasAttachment ? (
                                '—'
                              ) : (
                                <Stack spacing={0.75} alignItems='flex-start'>
                                  {row.notes && (
                                    <Tooltip title={row.notes}>
                                      <Typography
                                        variant='body2'
                                        sx={{
                                          display: '-webkit-box',
                                          WebkitLineClamp: 1,
                                          WebkitBoxOrient: 'vertical',
                                          overflow: 'hidden',
                                          maxWidth: 240
                                        }}
                                      >
                                        {row.notes}
                                      </Typography>
                                    </Tooltip>
                                  )}
                                  <Stack direction='row' spacing={0.5} flexWrap='wrap' useFlexGap>
                                    {row.fertilized && <Chip size='small' label='Pupuk' />}
                                    {row.watered && <Chip size='small' label='Siram' />}
                                    {row.photo_url && /^https?:\/\//i.test(row.photo_url) && (
                                      <Chip
                                        size='small'
                                        label='Foto'
                                        component='a'
                                        href={row.photo_url}
                                        target='_blank'
                                        rel='noopener noreferrer'
                                        clickable
                                      />
                                    )}
                                    {evidenceCount > 0 && (
                                      <Chip size='small' label={`${evidenceCount} bukti`} />
                                    )}
                                  </Stack>
                                </Stack>
                              )}
                            </TableCell>
                            <TableCell align='right' sx={{ verticalAlign: 'top' }}>
                              <Button
                                size='small'
                                variant='outlined'
                                startIcon={<i className='ri-eye-line' />}
                                onClick={() => setDetailRow(row)}
                                sx={{ textTransform: 'none', fontWeight: 600, whiteSpace: 'nowrap' }}
                              >
                                Detail
                              </Button>
                            </TableCell>
                          </TableRow>
                        )
                      })}
                    </TableBody>
                  </Table>
                </TableContainer>
                <TablePagination
                  component='div'
                  page={page}
                  onPageChange={(_, next) => setPage(next)}
                  labelDisplayedRows={({ from, to, count }) => `${from}–${to} dari ${count}`}
                  labelRowsPerPage='Baris per halaman'
                  rowsPerPage={25}
                  rowsPerPageOptions={[25]}
                  count={measurements.data.meta.total ?? 0}
                />
              </>
            )}
          </>
        )}
      </Box>

      <Dialog open={Boolean(detailRow)} onClose={() => setDetailRow(null)} maxWidth='sm' fullWidth>
        <DialogTitle component='div'>
          <Typography variant='h6' component='span' sx={{ fontWeight: 700, display: 'block' }}>
            Detail Pengukuran
          </Typography>
          {detailRow && detailDate && (
            <Typography variant='body2' color='text.secondary' sx={{ mt: 0.5 }}>
              {detailDate.date} · {detailDate.time}
            </Typography>
          )}
        </DialogTitle>
        <DialogContent dividers>
          {detailRow && (
            <Stack spacing={1.5}>
              <Box>
                <Typography variant='caption' color='text.secondary' sx={{ fontWeight: 600 }}>
                  Pohon
                </Typography>
                <Typography variant='body2' sx={{ fontWeight: 700 }}>
                  {detailRow.tree?.tree_code ?? detailRow.tree_id}
                  {detailRow.tree?.local_name ? ` — ${detailRow.tree.local_name}` : ''}
                </Typography>
                {detailRow.tree?.scientific_name && (
                  <Typography variant='caption' color='text.secondary' sx={{ fontStyle: 'italic' }}>
                    {detailRow.tree.scientific_name}
                  </Typography>
                )}
              </Box>
              <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 2 }}>
                <Box>
                  <Typography variant='caption' color='text.secondary' sx={{ fontWeight: 600 }}>
                    Tinggi
                  </Typography>
                  <MeasurementValue
                    current={detailRow.height_m}
                    previous={detailRow.previous?.height_m}
                    unit='m'
                  />
                </Box>
                <Box>
                  <Typography variant='caption' color='text.secondary' sx={{ fontWeight: 600 }}>
                    Diameter
                  </Typography>
                  <MeasurementValue
                    current={detailRow.dbh_cm}
                    previous={detailRow.previous?.dbh_cm}
                    unit='cm'
                  />
                </Box>
                <Box>
                  <Typography variant='caption' color='text.secondary' sx={{ fontWeight: 600 }}>
                    Kondisi
                  </Typography>
                  <Stack direction='row' spacing={1} alignItems='center' flexWrap='wrap'>
                    <Chip
                      size='small'
                      label={healthLabel(detailRow.health_status)}
                      color={HEALTH_COLORS[detailRow.health_status ?? ''] || 'default'}
                      sx={{ fontWeight: 600 }}
                    />
                    {changed(detailRow.health_status, detailRow.previous?.health_status) && (
                      <Typography variant='caption' color='text.secondary'>
                        Sebelumnya: {healthLabel(detailRow.previous?.health_status)}
                      </Typography>
                    )}
                  </Stack>
                </Box>
                <Box>
                  <Typography variant='caption' color='text.secondary' sx={{ fontWeight: 600 }}>
                    Sumber
                  </Typography>
                  <Typography variant='body2'>
                    {detailRow.submitted_by ?? (detailRow.submission_id ? 'Survei' : 'Manual')}
                  </Typography>
                </Box>
              </Box>
              <Box>
                <Typography variant='caption' color='text.secondary' sx={{ fontWeight: 600 }}>
                  Perlakuan
                </Typography>
                <Stack direction='row' spacing={0.75} sx={{ mt: 0.5 }}>
                  <Chip size='small' label={`Pupuk: ${detailRow.fertilized ? 'Ya' : 'Tidak'}`} />
                  <Chip size='small' label={`Penyiraman: ${detailRow.watered ? 'Ya' : 'Tidak'}`} />
                </Stack>
              </Box>
              <Box>
                <Typography variant='caption' color='text.secondary' sx={{ fontWeight: 600 }}>
                  Catatan
                </Typography>
                <Typography variant='body2' sx={{ whiteSpace: 'pre-wrap' }}>
                  {detailRow.notes || 'Tidak ada catatan.'}
                </Typography>
              </Box>
              {(detailRow.photo_url || detailRow.evidence_ids?.length) && (
                <Box>
                  <Typography variant='caption' color='text.secondary' sx={{ fontWeight: 600 }}>
                    Bukti & Dokumentasi
                  </Typography>
                  <Stack direction='row' spacing={1} flexWrap='wrap' useFlexGap sx={{ mt: 0.75 }}>
                    {detailRow.photo_url && /^https?:\/\//i.test(detailRow.photo_url) && (
                      <Button
                        size='small'
                        variant='outlined'
                        href={detailRow.photo_url}
                        target='_blank'
                        rel='noopener noreferrer'
                        startIcon={<i className='ri-image-line' />}
                        sx={{ textTransform: 'none' }}
                      >
                        Foto
                      </Button>
                    )}
                    {detailRow.evidence_ids?.map((id, index) => (
                      <Button
                        key={id}
                        size='small'
                        variant='outlined'
                        onClick={() => {
                          setDetailRow(null)
                          setEvidenceId(id)
                        }}
                        startIcon={<i className='ri-attachment-2' />}
                        sx={{ textTransform: 'none' }}
                      >
                        Bukti {index + 1}
                      </Button>
                    ))}
                  </Stack>
                </Box>
              )}
            </Stack>
          )}
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={() => setDetailRow(null)} sx={{ textTransform: 'none' }}>
            Tutup
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog open={Boolean(evidenceId)} onClose={() => setEvidenceId(null)} maxWidth='sm' fullWidth>
        <DialogTitle>Foto pengukuran</DialogTitle>
        <DialogContent>
          {evidence.isPending && <LinearProgress />}
          {evidence.isError && <Alert severity='error'>{areaError(evidence.error)}</Alert>}
          {evidence.data && (
            <Button
              href={evidence.data.url}
              target='_blank'
              rel='noopener noreferrer'
              startIcon={<i className='ri-external-link-line' />}
            >
              Buka foto
            </Button>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setEvidenceId(null)}>Tutup</Button>
        </DialogActions>
      </Dialog>
    </Stack>
  )
}
