'use client'

import { useMemo, useState } from 'react'

import dynamic from 'next/dynamic'
import { useRouter } from 'next/navigation'

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Chip from '@mui/material/Chip'
import CircularProgress from '@mui/material/CircularProgress'
import Divider from '@mui/material/Divider'
import Stack from '@mui/material/Stack'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'

import { useCan } from '@/features/access/hooks/useAccess'
import { formatDate } from '@/utils/format'

import { surveysApi } from '../api'
import SurveyEvidenceGallery from '../components/SurveyEvidenceGallery'
import { getSurveysErrorMessage } from '../errors'
import { surveysQueryKeys } from '../queryKeys'
import type { SurveyReviewDecision, SurveySubmissionDto } from '../types'

const SurveyLocationMap = dynamic(() => import('../components/SurveyLocationMap'), {
  ssr: false,
  loading: () => (
    <Box sx={{ height: 360, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <CircularProgress size={28} />
    </Box>
  )
})

const FIELD_LABELS: Record<string, string> = {
  diameter_cm: 'Diameter (cm)',
  dbh_cm: 'Diameter (cm)',
  height_m: 'Tinggi (m)',
  health_status: 'Kondisi Pohon',
  health_condition: 'Kondisi Pohon',
  carbon_est_kg: 'Estimasi Biomassa (kg)',
  canopy_cover_pct: 'Tutupan Tajuk (%)',
  fertilized: 'Pemupukan',
  watered: 'Penyiraman',
  notes: 'Catatan Lapangan',
  tree_code: 'Kode Pohon',
  tree_id: 'ID Pohon',
  barcode_uid: 'Kode Barcode',
  captured_at: 'Waktu Pengambilan',
  pest_detected: 'Hama Terdeteksi',
  leaf_density: 'Kepadatan Daun (%)',
  action: 'Tindakan'
}

const HEALTH_LABELS: Record<string, string> = {
  HEALTHY: 'Sehat',
  ATTENTION: 'Kurang Sehat / Perlu Perhatian',
  UNHEALTHY: 'Tidak Sehat',
  CRITICAL: 'Kritis',
  DEAD: 'Mati',
  UNASSESSED: 'Belum Dinilai'
}

const STATUS_LABEL: Record<string, string> = {
  SUBMITTED: 'Menunggu Review',
  UNDER_REVIEW: 'Sedang Ditinjau',
  APPROVED: 'Disetujui',
  REVISION_REQUIRED: 'Perlu Revisi',
  REJECTED: 'Ditolak'
}

const STATUS_COLOR: Record<string, 'success' | 'warning' | 'error' | 'info' | 'default'> = {
  SUBMITTED: 'warning',
  UNDER_REVIEW: 'info',
  APPROVED: 'success',
  REVISION_REQUIRED: 'warning',
  REJECTED: 'error'
}

function formatValue(value: unknown): string {
  if (value === null || value === undefined || value === '') return '-'
  if (typeof value === 'boolean') return value ? 'Ya' : 'Tidak'
  if (typeof value === 'object') return JSON.stringify(value)
  return String(value)
}

function healthLabel(value?: string | null) {
  return HEALTH_LABELS[String(value || '').toUpperCase()] || value || '-'
}

function reading(value: unknown) {
  return value === null || value === undefined || value === '' ? '-' : String(value)
}

function distanceMeters(lat1: number, lon1: number, lat2: number, lon2: number) {
  const toRad = (value: number) => (value * Math.PI) / 180
  const earthRadius = 6371000
  const dLat = toRad(lat2 - lat1)
  const dLon = toRad(lon2 - lon1)
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2
  return 2 * earthRadius * Math.asin(Math.sqrt(a))
}

function formatDistance(meters: number) {
  if (meters >= 1000) return `${(meters / 1000).toFixed(2)} km`
  return `${Math.round(meters)} m`
}

function InfoRow({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <Box sx={{ display: 'contents' }}>
      <Typography variant='body2' color='text.secondary'>
        {label}
      </Typography>
      <Typography variant='body2' sx={{ fontWeight: 600, overflowWrap: 'anywhere' }}>
        {value}
      </Typography>
    </Box>
  )
}

function Panel({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <Box sx={{ border: '1px solid', borderColor: 'divider', borderRadius: 2, p: 2.5 }}>
      <Typography variant='subtitle1' sx={{ fontWeight: 700, mb: 1.5 }}>
        {title}
      </Typography>
      {children}
    </Box>
  )
}

export default function SurveyDetailPage({ submissionId }: { submissionId: string }) {
  const router = useRouter()
  const can = useCan()
  const queryClient = useQueryClient()
  const [notes, setNotes] = useState('')
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null)

  const detailQuery = useQuery({
    queryKey: surveysQueryKeys.detail(submissionId),
    queryFn: () => surveysApi.detail(submissionId),
    enabled: Boolean(submissionId)
  })

  const reviewMutation = useMutation({
    mutationFn: ({ decision, reviewNotes }: { decision: SurveyReviewDecision; reviewNotes: string }) =>
      surveysApi.review(submissionId, { decision, notes: reviewNotes }),
    onSuccess: async (_, variables) => {
      setFeedback({
        type: 'success',
        message:
          variables.decision === 'APPROVED'
            ? 'Laporan berhasil disetujui.'
            : 'Permintaan revisi berhasil dikirim ke surveyor.'
      })
      setNotes('')
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: surveysQueryKeys.detail(submissionId) }),
        queryClient.invalidateQueries({ queryKey: surveysQueryKeys.reviewQueue() })
      ])
    },
    onError: error => {
      setFeedback({
        type: 'error',
        message: getSurveysErrorMessage(error, 'Gagal menyimpan keputusan review.')
      })
    }
  })

  const detail: SurveySubmissionDto | undefined = detailQuery.data
  const tree = detail?.tree ?? null
  const payload = useMemo(() => (detail?.payload ?? {}) as Record<string, unknown>, [detail?.payload])
  const payloadEntries = Object.entries(payload).filter(([, value]) => value !== null && value !== undefined && value !== '')
  const status = String(detail?.status || '').toUpperCase()
  const canReview = can('submissions.review') && ['SUBMITTED', 'UNDER_REVIEW'].includes(status)

  const submitDecision = (decision: SurveyReviewDecision) => {
    setFeedback(null)
    if (decision === 'REVISION_REQUIRED' && !notes.trim()) {
      setFeedback({ type: 'error', message: 'Catatan reviewer wajib diisi untuk meminta revisi.' })
      return
    }
    reviewMutation.mutate({ decision, reviewNotes: notes.trim() })
  }

  if (detailQuery.isPending) {
    return (
      <Stack alignItems='center' spacing={2} sx={{ py: 10 }}>
        <CircularProgress />
        <Typography color='text.secondary'>Memuat detail hasil survei…</Typography>
      </Stack>
    )
  }

  if (detailQuery.isError || !detail) {
    return (
      <Stack spacing={2}>
        <Button variant='text' onClick={() => router.push('/dashboard/surveys')} sx={{ alignSelf: 'flex-start' }}>
          ← Kembali ke Review Survei
        </Button>
        <Alert
          severity='error'
          action={<Button onClick={() => void detailQuery.refetch()}>Coba Lagi</Button>}
        >
          {getSurveysErrorMessage(detailQuery.error, 'Detail hasil survei gagal dimuat.')}
        </Alert>
      </Stack>
    )
  }

  const lat = tree?.latitude ?? null
  const lon = tree?.longitude ?? null
  const treeCode = tree?.tree_code || (typeof payload.tree_code === 'string' ? payload.tree_code : '-')
  const latestMeasurement = detail.measurements?.[0] ?? null
  const dbh = latestMeasurement?.dbhCm ?? tree?.dbh_cm ?? payload.diameter_cm ?? payload.dbh_cm
  const height = latestMeasurement?.heightM ?? tree?.height_m ?? payload.height_m
  const condition = latestMeasurement?.healthStatus ?? tree?.health_status ?? payload.health_status ?? payload.health_condition
  const mapsLink =
    lat !== null && lon !== null ? `https://www.google.com/maps?q=${lat},${lon}` : null
  const surveyEvidence =
    (detail.evidence ?? []).find(
      item => item.uploadState === 'completed' && item.lat != null && item.lon != null
    ) ?? (detail.evidence ?? []).find(item => item.lat != null && item.lon != null)
  const surveyLat = surveyEvidence?.lat ?? null
  const surveyLon = surveyEvidence?.lon ?? null
  const separations =
    lat !== null && lon !== null && surveyLat !== null && surveyLon !== null
      ? distanceMeters(Number(lat), Number(lon), Number(surveyLat), Number(surveyLon))
      : null
  const surveyMapsLink =
    surveyLat !== null && surveyLon !== null
      ? `https://www.google.com/maps?q=${surveyLat},${surveyLon}`
      : null

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3, maxWidth: '100%' }}>
      <Box>
        <Button
          variant='text'
          startIcon={<i className='ri-arrow-left-line' />}
          onClick={() => router.push('/dashboard/surveys')}
          sx={{ alignSelf: 'flex-start', mb: 1 }}
        >
          Kembali ke Review Survei
        </Button>
        <Stack direction={{ xs: 'column', md: 'row' }} justifyContent='space-between' alignItems='flex-start' gap={2}>
          <Box>
            <Typography variant='h5' sx={{ fontWeight: 700 }}>
              Detail Hasil Survei {treeCode !== '-' ? `— ${treeCode}` : ''}
            </Typography>
            <Typography variant='body2' color='text.secondary' sx={{ mt: 0.5 }}>
              {detail.assignment?.code || '-'} • {detail.assignment?.area?.name || '-'} • Petugas{' '}
              {detail.author?.name || '-'}
            </Typography>
            <Stack direction='row' spacing={1} flexWrap='wrap' sx={{ mt: 1.5 }}>
              <Chip
                size='small'
                label={STATUS_LABEL[status] || status || '-'}
                color={STATUS_COLOR[status] || 'default'}
              />
              <Chip size='small' variant='outlined' label={detail.taskType || '-'} />
              {detail.version ? <Chip size='small' variant='outlined' label={`Versi ${detail.version}`} /> : null}
            </Stack>
          </Box>
          <Stack direction='row' spacing={1} alignItems='flex-start' flexWrap='wrap'>
            <Button variant='outlined' onClick={() => void detailQuery.refetch()} disabled={detailQuery.isFetching}>
              Muat Ulang
            </Button>
            {mapsLink && (
              <Button variant='contained' href={mapsLink} target='_blank' rel='noopener noreferrer'>
                Buka di Google Maps
              </Button>
            )}
          </Stack>
        </Stack>
      </Box>

      {feedback && (
        <Alert severity={feedback.type} onClose={() => setFeedback(null)}>
          {feedback.message}
        </Alert>
      )}

      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', lg: 'minmax(0, 1.6fr) minmax(320px, 1fr)' }, gap: 3 }}>
        <Stack spacing={3}>
          <Panel title='Peta Lokasi Pohon'>
            <SurveyLocationMap
              latitude={typeof lat === 'number' ? lat : lat !== null ? Number(lat) : null}
              longitude={typeof lon === 'number' ? lon : lon !== null ? Number(lon) : null}
              label={`${treeCode}${tree?.species?.local_name ? ` — ${tree.species.local_name}` : ''}`}
              surveyLatitude={surveyLat}
              surveyLongitude={surveyLon}
              areaBoundary={detail.area_boundary}
            />
            {surveyLat !== null && surveyLon !== null && (
              <Box
                sx={{
                  mt: 2,
                  p: 1.5,
                  borderRadius: 1.5,
                  border: '1px solid',
                  borderColor: separations !== null && separations > 100 ? 'warning.main' : 'divider',
                  bgcolor: 'action.hover'
                }}
              >
                <Typography variant='body2'>
                  <strong>GPS Surveyor (mobile):</strong> {surveyLat}, {surveyLon}
                  {surveyEvidence?.accuracyM != null ? ` (±${surveyEvidence.accuracyM} m)` : ''}
                </Typography>
                {separations !== null && (
                  <Typography variant='body2' sx={{ mt: 0.5 }}>
                    <strong>Jarak ke titik master pohon:</strong> {formatDistance(separations)}
                    {separations > 100 ? ' — koordinat master pohon berbeda dari lokasi survei.' : ' — sesuai lokasi pohon.'}
                  </Typography>
                )}
                {surveyMapsLink && (
                  <Button
                    size='small'
                    variant='outlined'
                    href={surveyMapsLink}
                    target='_blank'
                    rel='noopener noreferrer'
                    sx={{ mt: 1, textTransform: 'none' }}
                  >
                    Buka GPS Survei di Google Maps
                  </Button>
                )}
              </Box>
            )}
            {tree?.species && (
              <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '190px 1fr' }, columnGap: 2, rowGap: 0.5, mt: 2 }}>
                <InfoRow label='Nama lokal' value={tree.species.local_name || '-'} />
                <InfoRow
                  label='Nama ilmiah'
                  value={<em>{tree.species.scientific_name || '-'}</em>}
                />
                <InfoRow label='Famili' value={tree.species.family || '-'} />
                <InfoRow
                  label='Status IUCN'
                  value={tree.species.iucn_status || '-'}
                />
                <InfoRow label='Koordinat pohon' value={lat !== null && lon !== null ? `${lat}, ${lon}` : 'Belum tersedia'} />
              </Box>
            )}
          </Panel>

          <Panel title='Hasil Pengukuran & Kondisi Pohon'>
            <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr 1fr', md: 'repeat(4, 1fr)' }, gap: 2, mb: 2 }}>
              <Box sx={{ p: 1.5, bgcolor: 'action.hover', borderRadius: 1.5 }}>
                <Typography variant='caption' color='text.secondary'>Diameter</Typography>
                <Typography variant='subtitle1' sx={{ fontWeight: 700 }}>{reading(dbh)} cm</Typography>
              </Box>
              <Box sx={{ p: 1.5, bgcolor: 'action.hover', borderRadius: 1.5 }}>
                <Typography variant='caption' color='text.secondary'>Tinggi</Typography>
                <Typography variant='subtitle1' sx={{ fontWeight: 700 }}>{reading(height)} m</Typography>
              </Box>
              <Box sx={{ p: 1.5, bgcolor: 'action.hover', borderRadius: 1.5 }}>
                <Typography variant='caption' color='text.secondary'>Kondisi Pohon</Typography>
                <Typography variant='subtitle1' sx={{ fontWeight: 700 }}>{healthLabel(typeof condition === 'string' ? condition : undefined)}</Typography>
              </Box>
              <Box sx={{ p: 1.5, bgcolor: 'action.hover', borderRadius: 1.5 }}>
                <Typography variant='caption' color='text.secondary'>Estimasi Biomassa</Typography>
                <Typography variant='subtitle1' sx={{ fontWeight: 700 }}>
                  {reading(latestMeasurement?.carbonEstKg ?? payload.carbon_est_kg)} kg
                </Typography>
              </Box>
            </Box>

            <Typography variant='subtitle2' sx={{ fontWeight: 700, mb: 1 }}>
              Isian Formulir Survei
            </Typography>
            {payloadEntries.length > 0 ? (
              <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '200px 1fr' }, columnGap: 2, rowGap: 0.75 }}>
                {payloadEntries.map(([key, value]) => (
                  <InfoRow key={key} label={FIELD_LABELS[key] || key} value={formatValue(value)} />
                ))}
              </Box>
            ) : (
              <Typography variant='body2' color='text.secondary'>Payload pengamatan kosong.</Typography>
            )}
          </Panel>

          <Panel title='Foto Bukti Lapangan'>
            <SurveyEvidenceGallery
              evidence={(detail.evidence ?? []).map(item => ({
                id: item.id,
                mime: item.mime ?? 'image/jpeg',
                capturedAt: item.capturedAt ? formatDate(item.capturedAt) : '-',
                lat: item.lat ?? null,
                lon: item.lon ?? null,
                accuracyM: item.accuracyM ?? null,
                uploadState: item.uploadState ?? '-'
              }))}
            />
          </Panel>

          <Panel title='Riwayat Review'>
            {(detail.reviews ?? []).length === 0 ? (
              <Alert severity='info'>Belum ada riwayat review untuk laporan ini.</Alert>
            ) : (
              <Stack spacing={1.5}>
                {(detail.reviews ?? []).map(review => (
                  <Box key={review.id} sx={{ p: 1.5, border: '1px solid', borderColor: 'divider', borderRadius: 1.5 }}>
                    <Stack direction='row' justifyContent='space-between' flexWrap='wrap' gap={1}>
                      <Typography variant='subtitle2' sx={{ fontWeight: 700 }}>
                        {review.reviewer?.name || '-'} • {review.decision || '-'}
                      </Typography>
                      <Typography variant='caption' color='text.secondary'>
                        {review.createdAt ? formatDate(review.createdAt) : '-'}
                      </Typography>
                    </Stack>
                    {review.notes && (
                      <Typography variant='body2' sx={{ mt: 0.75 }}>
                        {review.notes}
                      </Typography>
                    )}
                  </Box>
                ))}
              </Stack>
            )}
          </Panel>
        </Stack>

        <Stack spacing={3}>
          <Panel title='Informasi Laporan'>
            <Box sx={{ display: 'grid', gridTemplateColumns: '130px 1fr', columnGap: 2, rowGap: 0.75 }}>
              <InfoRow label='Pohon' value={treeCode} />
              <InfoRow label='Surveyor' value={detail.author?.name || '-'} />
              <InfoRow label='Email' value={detail.author?.email || '-'} />
              <InfoRow label='Kawasan' value={detail.assignment?.area?.name || '-'} />
              <InfoRow label='Penugasan' value={detail.assignment?.code || '-'} />
              <InfoRow label='Jenis Tugas' value={detail.taskType || '-'} />
              <InfoRow
                label='Tanggal Kirim'
                value={detail.submittedAt ? formatDate(detail.submittedAt) : '-'}
              />
              <InfoRow
                label='Disetujui'
                value={detail.acceptedAt ? formatDate(detail.acceptedAt) : '-'}
              />
              {detail.parentSubmissionId ? (
                <InfoRow label='Revisi dari' value={<code>{detail.parentSubmissionId}</code>} />
              ) : null}
            </Box>
          </Panel>

          {(detail.measurements ?? []).length > 0 && (
            <Panel title='Riwayat Pengukuran Pohon'>
              <Stack spacing={1.25}>
                {(detail.measurements ?? []).map((row, index) => (
                  <Box key={row.id} sx={{ pb: 1.25, borderBottom: index < (detail.measurements?.length ?? 0) - 1 ? '1px solid' : 'none', borderColor: 'divider' }}>
                    <Stack direction='row' justifyContent='space-between' gap={1} flexWrap='wrap'>
                      <Typography variant='caption' sx={{ fontWeight: 700 }}>
                        {row.measuredAt ? formatDate(row.measuredAt) : '-'}
                      </Typography>
                      <Chip size='small' label={healthLabel(row.healthStatus)} />
                    </Stack>
                    <Typography variant='body2' sx={{ mt: 0.5 }}>
                      Diameter: <strong>{reading(row.dbhCm)} cm</strong> • Tinggi:{' '}
                      <strong>{reading(row.heightM)} m</strong>
                    </Typography>
                    {(row.fertilized || row.watered) && (
                      <Typography variant='caption' color='text.secondary' display='block'>
                        {row.fertilized ? 'Pemupukan' : ''}
                        {row.fertilized && row.watered ? ' • ' : ''}
                        {row.watered ? 'Penyiraman' : ''}
                      </Typography>
                    )}
                    {row.notes && (
                      <Typography variant='caption' color='text.secondary' display='block'>
                        Catatan: {row.notes}
                      </Typography>
                    )}
                  </Box>
                ))}
              </Stack>
            </Panel>
          )}

          {canReview ? (
            <Panel title='Keputusan Review'>
              <Stack spacing={2}>
                <TextField
                  fullWidth
                  multiline
                  minRows={3}
                  label='Catatan Reviewer (wajib untuk minta revisi)'
                  placeholder='Tuliskan catatan atau instruksi revisi untuk surveyor...'
                  value={notes}
                  onChange={event => {
                    setNotes(event.target.value)
                    if (feedback?.type === 'error') setFeedback(null)
                  }}
                />
                <Divider />
                <Stack direction='row' spacing={1}>
                  <Button
                    variant='outlined'
                    color='error'
                    disabled={reviewMutation.isPending}
                    onClick={() => submitDecision('REVISION_REQUIRED')}
                    sx={{ flex: 1, textTransform: 'none', fontWeight: 600 }}
                  >
                    Minta Revisi
                  </Button>
                  <Button
                    variant='contained'
                    disabled={reviewMutation.isPending}
                    onClick={() => submitDecision('APPROVED')}
                    sx={{ flex: 1, bgcolor: '#176B4D', textTransform: 'none', fontWeight: 600 }}
                  >
                    {reviewMutation.isPending ? 'Menyimpan...' : 'Setujui Laporan'}
                  </Button>
                </Stack>
              </Stack>
            </Panel>
          ) : (
            <Alert severity={status === 'APPROVED' ? 'success' : status === 'REVISION_REQUIRED' ? 'warning' : 'info'}>
              {status === 'APPROVED'
                ? 'Laporan ini sudah disetujui reviewer.'
                : status === 'REVISION_REQUIRED'
                  ? 'Laporan ini dikembalikan ke surveyor untuk direvisi.'
                  : 'Tidak ada aksi review yang tersedia untuk status laporan ini.'}
            </Alert>
          )}
        </Stack>
      </Box>
    </Box>
  )
}
