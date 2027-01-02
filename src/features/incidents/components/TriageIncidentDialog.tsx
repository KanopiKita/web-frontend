'use client'

import { useState } from 'react'

import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'

import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogTitle from '@mui/material/DialogTitle'
import LinearProgress from '@mui/material/LinearProgress'
import MenuItem from '@mui/material/MenuItem'
import Stack from '@mui/material/Stack'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'

import { StatusChip } from '@/components/ui'
import { useCan } from '@/features/access/hooks/useAccess'
import { formatDateTime } from '@/utils/format'

import { getIncidentsErrorMessage } from '../errors'
import { useIncidentDetail, useIncidentEvidence } from '../hooks/useIncidents'
import { getSeverityMeta, getTriageMeta } from '../lib'
import { resolutionSchema } from '../schemas'
import type { TriageIncidentDialogProps } from '../types'

const inspectionStatuses: Record<string, string> = {
  ASSIGNED: 'Ditugaskan',
  IN_PROGRESS: 'Sedang dikerjakan',
  SUBMITTED: 'Menunggu review',
  UNDER_REVIEW: 'Sedang ditinjau',
  REVISION_REQUIRED: 'Perlu revisi',
  APPROVED: 'Disetujui',
  CANCELLED: 'Dibatalkan',
  REJECTED: 'Ditolak'
}

const inspectionFields: Record<string, string> = {
  health_status: 'Kondisi pohon',
  pest_detected: 'Hama terdeteksi',
  leaf_density: 'Kepadatan daun (%)',
  notes: 'Temuan',
  action: 'Tindakan'
}

function fieldValue(value: unknown): string {
  if (value === null || value === undefined) return '—'
  if (typeof value === 'boolean') return value ? 'Ya' : 'Tidak'
  return typeof value === 'object' ? JSON.stringify(value) : String(value)
}

export default function TriageIncidentDialog({ incident, onClose, onTriage, isPending, error }: TriageIncidentDialogProps) {
  const can = useCan()
  const [assigneeId, setAssigneeId] = useState('')
  const [evidenceId, setEvidenceId] = useState<string | null>(null)
  const detail = useIncidentDetail(incident?.id ?? null)
  const evidenceLink = useIncidentEvidence(evidenceId)
  const { register, handleSubmit, formState: { errors } } = useForm({
    resolver: zodResolver(resolutionSchema),
    defaultValues: { notes: '' }
  })

  if (!incident) return null

  const { data } = detail
  const status = data?.status ?? incident.triageStatus
  const severity = getSeverityMeta(incident.severity)
  const triage = getTriageMeta(status)
  const inspection = data?.inspection
  const submission = inspection?.submission
  const fields = submission?.payload && typeof submission.payload === 'object' && !Array.isArray(submission.payload)
    ? Object.entries(submission.payload)
    : []
  const canAssign = data?.status === 'REPORTED' && !inspection
  const readyToClose = Boolean(data && status !== 'RESOLVED' && (
    !inspection || (inspection.status === 'APPROVED' && submission?.status === 'APPROVED' &&
      submission.evidence.length >= inspection.requiredPhotos)
  ))
  const closeWithNotes = handleSubmit(({ notes }) => {
    if (readyToClose) onTriage({ status: 'RESOLVED', resolution_notes: notes, submission_id: submission?.id })
  })

  return (
    <Dialog open onClose={isPending ? undefined : onClose} maxWidth='sm' fullWidth>
      <DialogTitle>Triage Insiden {incident.ticketCode}</DialogTitle>
      <DialogContent dividers>
        <Stack spacing={2}>
          <Typography variant='subtitle1'>Pohon {incident.treeCode}</Typography>
          <Typography variant='body2' color='text.secondary'>
            {incident.area} · {incident.reportedBy} · {incident.reportedAt}
          </Typography>
          <Stack direction='row' spacing={1}>
            <StatusChip label={severity.label} tone={severity.tone} />
            <StatusChip label={triage.label} tone={triage.tone} />
          </Stack>
          <Typography variant='body2'>{incident.description}</Typography>

          {detail.isPending && <LinearProgress aria-label='Memuat tindak lanjut insiden' />}
          {detail.isError && <Alert severity='error' action={<Button onClick={() => void detail.refetch()}>Coba lagi</Button>}>
            {getIncidentsErrorMessage(detail.error, 'Gagal memuat detail insiden.')}
          </Alert>}
          {error && <Alert severity='error'>{error}</Alert>}

          {canAssign && (
            <TextField select fullWidth label='Surveyor untuk inspeksi' value={assigneeId}
              onChange={event => setAssigneeId(event.target.value)}
              disabled={isPending || !data?.surveyors.length}
              helperText={!data?.surveyors.length ? 'Belum ada surveyor aktif di organisasi kawasan ini.' : undefined}>
              {data?.surveyors.map(surveyor => <MenuItem key={surveyor.id} value={surveyor.id}>{surveyor.name}</MenuItem>)}
            </TextField>
          )}

          {inspection && (
            <Stack spacing={1.5}>
              <Stack direction='row' justifyContent='space-between' alignItems='center'>
                <Typography variant='subtitle2'>Hasil inspeksi</Typography>
                {status !== 'RESOLVED' && (
                  <Button size='small' disabled={detail.isFetching || isPending} onClick={() => void detail.refetch()}>
                    Muat ulang hasil
                  </Button>
                )}
              </Stack>
              <Typography variant='body2'>{inspection.code} · {inspection.assignee.name}</Typography>
              <Typography variant='body2'>{inspectionStatuses[submission?.status ?? inspection.status] ?? inspection.status}</Typography>
              {!submission && <Typography variant='body2' color='text.secondary'>Hasil inspeksi belum dikirim.</Typography>}
              {submission && (
                <>
                  <Typography variant='caption'>{submission.author.name} · {formatDateTime(submission.submittedAt)}</Typography>
                  {fields.map(([key, value]) => (
                    <Typography key={key} variant='body2' sx={{ overflowWrap: 'anywhere', whiteSpace: 'pre-wrap' }}>
                      <strong>{Object.prototype.hasOwnProperty.call(inspectionFields, key) ? inspectionFields[key] : key.replaceAll('_', ' ')}</strong> · {fieldValue(value)}
                    </Typography>
                  ))}
                  {submission.evidence.map((photo, index) => (
                    <Box key={photo.id}>
                      <Button size='small' onClick={() => setEvidenceId(photo.id)}>Tampilkan tautan foto {index + 1}</Button>
                      <Typography variant='caption' display='block'>
                        {formatDateTime(photo.capturedAt)} · {photo.lat}, {photo.lon} · akurasi {photo.accuracyM} m
                      </Typography>
                      {evidenceId === photo.id && (
                        <>
                          {evidenceLink.isPending && <LinearProgress />}
                          {evidenceLink.isError && <Alert severity='error'>
                            {getIncidentsErrorMessage(evidenceLink.error, 'Gagal memuat bukti foto.')}
                          </Alert>}
                          {evidenceLink.data && <Button href={evidenceLink.data.url} target='_blank' rel='noopener noreferrer'>
                            Buka foto {index + 1}
                          </Button>}
                        </>
                      )}
                    </Box>
                  ))}
                </>
              )}
              {status !== 'RESOLVED' && (submission?.status !== 'APPROVED' || inspection.status !== 'APPROVED') && (
                <Alert severity='info' action={can('submission.review.scoped') ? <Button href='/dashboard/surveys'>Buka review</Button> : undefined}>
                  Tutup insiden setelah hasil inspeksi disetujui.
                </Alert>
              )}
              {status !== 'RESOLVED' && submission?.status === 'APPROVED' && submission.evidence.length < inspection.requiredPhotos && (
                <Alert severity='info'>Template mewajibkan {inspection.requiredPhotos} foto. Tersedia {submission.evidence.length} foto.</Alert>
              )}
            </Stack>
          )}

          {data && status === 'INSPECTION_ASSIGNED' && !inspection && (
            <Alert severity='warning'>Penugasan lama belum memiliki tautan inspeksi. Catat hasil yang sudah diverifikasi bila menutup insiden ini.</Alert>
          )}
          {data?.resolutionNotes && (
            <Stack spacing={1}>
              <Typography variant='subtitle2'>Hasil tindakan</Typography>
              <Typography variant='body2' sx={{ whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>{data.resolutionNotes}</Typography>
              <Typography variant='caption'>{data.resolvedBy?.name ?? '—'} · {formatDateTime(data.resolvedAt)}</Typography>
            </Stack>
          )}

          {!!data?.history.length && (
            <Stack spacing={0.5}>
              <Typography variant='subtitle2'>Riwayat status</Typography>
              {data.history.map(event => <Typography key={event.id} variant='body2'>
                {formatDateTime(event.createdAt)} · {getTriageMeta(event.status).label} · {event.actor ?? '—'}
              </Typography>)}
            </Stack>
          )}

          {readyToClose && (
            <Box component='form' id='incident-resolution' onSubmit={closeWithNotes}>
              <TextField multiline minRows={3} fullWidth label='Hasil tindakan' disabled={isPending}
                error={Boolean(errors.notes)} helperText={errors.notes?.message} {...register('notes')} />
            </Box>
          )}
        </Stack>
      </DialogContent>

      <DialogActions>
        <Button disabled={isPending} onClick={onClose}>Tutup</Button>
        {canAssign && (
          <Button variant='outlined' disabled={isPending || !assigneeId}
            onClick={() => onTriage({ status: 'INSPECTION_ASSIGNED', assignee_id: assigneeId })}>
            Tugaskan Inspeksi
          </Button>
        )}
        {readyToClose && (
          <Button type='submit' form='incident-resolution' variant='contained' disabled={isPending}>Tandai Selesai</Button>
        )}
      </DialogActions>
    </Dialog>
  )
}
