'use client'

import { useEffect, useState } from 'react'

import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Chip from '@mui/material/Chip'
import CircularProgress from '@mui/material/CircularProgress'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogTitle from '@mui/material/DialogTitle'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'

import { evidenceApi } from '@/features/evidence/api'
import type { ReviewBatchDialogProps, SurveyEvidenceItem } from '../types'

const EvidencePhoto = ({ item }: { item: SurveyEvidenceItem }) => {
  const [url, setUrl] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    let active = true
    setLoading(true)
    setError(null)
    evidenceApi
      .url(item.id)
      .then(result => {
        if (active) setUrl(result.url)
      })
      .catch(loadError => {
        if (active) setError(loadError instanceof Error ? loadError.message : 'Gagal memuat foto bukti.')
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [item.id, reloadKey])

  return (
    <Box sx={{ border: '1px solid', borderColor: 'divider', borderRadius: 2, p: 1.5 }}>
      {loading ? (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <CircularProgress size={16} />
          <Typography variant='caption'>Memuat foto...</Typography>
        </Box>
      ) : error || !url ? (
        <Box>
          <Alert severity='error' sx={{ mb: 1 }}>
            {error || 'Foto tidak tersedia.'}
          </Alert>
          <Button size='small' variant='outlined' onClick={() => setReloadKey(value => value + 1)}>
            Muat Ulang
          </Button>
        </Box>
      ) : (
        <Box
          component='a'
          href={url}
          target='_blank'
          rel='noopener noreferrer'
          sx={{ display: 'block' }}
        >
          <Box
            component='img'
            src={url}
            alt={`Bukti ${item.id}`}
            sx={{ width: '100%', height: 160, objectFit: 'cover', borderRadius: 1, display: 'block' }}
          />
        </Box>
      )}
      <Typography variant='caption' color='text.secondary' display='block' sx={{ mt: 1 }}>
        Diambil: {item.capturedAt}
      </Typography>
      <Typography variant='caption' color='text.secondary' display='block'>
        GPS: {item.lat != null && item.lon != null ? `${item.lat}, ${item.lon}` : '-'} • Akurasi:{' '}
        {item.accuracyM != null ? `${item.accuracyM} m` : '-'}
      </Typography>
    </Box>
  )
}

const ReviewBatchDialog = ({
  batch,
  reviewable = true,
  notes,
  submitting,
  onNotesChange,
  onClose,
  onDecision
}: ReviewBatchDialogProps) => {
  const [localError, setLocalError] = useState<string | null>(null)

  useEffect(() => {
    setLocalError(null)
  }, [batch?.id])

  const submit = (decision: 'APPROVED' | 'REVISION_REQUIRED') => {
    if (decision === 'REVISION_REQUIRED' && !notes.trim()) {
      setLocalError('Catatan reviewer wajib diisi ketika meminta revisi.')
      return
    }
    setLocalError(null)
    onDecision(decision)
  }

  return (
    <Dialog open={Boolean(batch)} onClose={onClose} maxWidth='md' fullWidth>
      <DialogTitle sx={{ fontWeight: 700, color: 'text.primary' }}>
        {reviewable ? 'Review Pengiriman Batch Survei Lapangan' : 'Detail Hasil Survei Lapangan'}
      </DialogTitle>
      <DialogContent dividers sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
        {batch && (
          <>
            <Box sx={{ p: 2, bgcolor: 'action.hover', borderRadius: '8px' }}>
              <Typography variant='subtitle1' sx={{ fontWeight: 700, color: '#176B4D' }}>
                {batch.batchId} ({batch.assignmentCode})
              </Typography>
              <Typography variant='caption' sx={{ color: 'text.secondary' }}>
                Kawasan: {batch.area} • Petugas: {batch.surveyor} • Status:{' '}
                <Chip size='small' label={batch.reviewStatus || '-'} sx={{ height: 18, fontSize: '0.62rem' }} />
              </Typography>
              <Typography variant='caption' color='text.secondary' display='block' sx={{ mt: 0.5 }}>
                Pohon: <strong>{batch.treeCode}</strong> • Tanggal kirim: {batch.date}
              </Typography>
            </Box>

            <Box>
              <Typography variant='subtitle2' sx={{ fontWeight: 700, mb: 1 }}>
                Data Pengamatan Lengkap
              </Typography>
              {batch.payloadFields.length > 0 ? (
                <Box
                  sx={{
                    display: 'grid',
                    gridTemplateColumns: { xs: '1fr', sm: '180px 1fr' },
                    columnGap: 2,
                    rowGap: 0.5
                  }}
                >
                  {batch.payloadFields.map(field => (
                    <Box key={field.key} sx={{ display: 'contents' }}>
                      <Typography variant='caption' sx={{ color: 'text.secondary' }}>
                        {field.key}
                      </Typography>
                      <Typography variant='body2' sx={{ fontWeight: 600, overflowWrap: 'anywhere' }}>
                        {field.value}
                      </Typography>
                    </Box>
                  ))}
                </Box>
              ) : (
                <Typography variant='body2' color='text.secondary'>
                  Payload pengamatan kosong.
                </Typography>
              )}
            </Box>

            <Box>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                <Typography variant='subtitle2' sx={{ fontWeight: 700 }}>
                  Foto Bukti Lapangan
                </Typography>
                <Chip
                  size='small'
                  label={`${batch.evidence.filter(item => item.uploadState === 'completed').length} foto`}
                  variant='outlined'
                />
              </Box>
              {batch.evidence.some(item => item.uploadState === 'completed') ? (
                <>
                  {batch.evidence.some(item => item.uploadState !== 'completed') && (
                    <Alert severity='warning' sx={{ mb: 1.5 }}>
                      {batch.evidence.filter(item => item.uploadState !== 'completed').length} percobaan unggah
                      berstatus pending dan tidak ditampilkan.
                    </Alert>
                  )}
                  <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 1.5 }}>
                    {batch.evidence
                      .filter(item => item.uploadState === 'completed')
                      .map(item => (
                        <EvidencePhoto key={item.id} item={item} />
                      ))}
                  </Box>
                </>
              ) : (
                <Alert severity='info'>Belum ada foto bukti yang selesai diunggah pada laporan ini.</Alert>
              )}
            </Box>

            {batch.reviews.length > 0 && (
              <Box>
                <Typography variant='subtitle2' sx={{ fontWeight: 700, mb: 1 }}>
                  Riwayat Review Sebelumnya
                </Typography>
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                  {batch.reviews.map(review => (
                    <Box
                      key={review.id}
                      sx={{ p: 1.5, border: '1px solid', borderColor: 'divider', borderRadius: 2 }}
                    >
                      <Typography variant='caption' color='text.secondary'>
                        {review.reviewer} • {review.createdAt} • {review.decision}
                      </Typography>
                      {review.notes && (
                        <Typography variant='body2' sx={{ mt: 0.5 }}>
                          {review.notes}
                        </Typography>
                      )}
                    </Box>
                  ))}
                </Box>
              </Box>
            )}

            {localError && <Alert severity='error'>{localError}</Alert>}

            {reviewable ? (
              <TextField
                fullWidth
                multiline
                rows={2}
                label='Catatan Reviewer (wajib untuk minta revisi)'
                placeholder='Masukkan alasan persetujuan atau instruksi revisi...'
                value={notes}
                onChange={event => {
                  onNotesChange(event.target.value)
                  if (localError) setLocalError(null)
                }}
                error={Boolean(localError)}
                helperText={localError || 'Catatan tersimpan di riwayat review dan dikirim ke surveyor.'}
              />
            ) : null}
          </>
        )}
      </DialogContent>
      <DialogActions sx={{ p: 3, gap: 1 }}>
        {reviewable ? (
          <>
            <Button onClick={onClose} sx={{ color: 'text.secondary' }}>
              Batal
            </Button>
            <Button
              variant='outlined'
              disabled={submitting}
              onClick={() => submit('REVISION_REQUIRED')}
              sx={{ borderColor: '#D94B4B', color: '#D94B4B' }}
            >
              Minta Revisi
            </Button>
            <Button
              variant='contained'
              disabled={submitting}
              onClick={() => submit('APPROVED')}
              sx={{ bgcolor: '#176B4D', color: '#ffffff', fontWeight: 600 }}
            >
              {submitting ? 'Menyimpan...' : 'Setujui Batch'}
            </Button>
          </>
        ) : (
          <Button
            variant='contained'
            onClick={onClose}
            sx={{ bgcolor: '#176B4D', color: '#ffffff', fontWeight: 600 }}
          >
            Tutup
          </Button>
        )}
      </DialogActions>
    </Dialog>
  )
}

export default ReviewBatchDialog
