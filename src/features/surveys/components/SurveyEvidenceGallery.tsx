'use client'

import { useEffect, useState } from 'react'

import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import CircularProgress from '@mui/material/CircularProgress'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'

import { evidenceApi } from '@/features/evidence/api'

export interface SurveyEvidenceGalleryItem {
  id: string
  mime: string
  capturedAt: string
  lat: number | null
  lon: number | null
  accuracyM: number | null
  uploadState: string
}

const EvidenceCard = ({ item }: { item: SurveyEvidenceGalleryItem }) => {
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
        <Box component='a' href={url} target='_blank' rel='noopener noreferrer' sx={{ display: 'block' }}>
          <Box
            component='img'
            src={url}
            alt={`Bukti ${item.id}`}
            sx={{ width: '100%', height: 200, objectFit: 'cover', borderRadius: 1, display: 'block' }}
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
      <Typography variant='caption' color='text.secondary' display='block'>
        Status unggah: {item.uploadState}
      </Typography>
    </Box>
  )
}

export default function SurveyEvidenceGallery({ evidence }: { evidence: SurveyEvidenceGalleryItem[] }) {
  const completed = evidence.filter(item => item.uploadState === 'completed')
  const pendingCount = evidence.length - completed.length

  if (completed.length === 0) {
    return (
      <Stack spacing={1}>
        <Alert severity='info'>Belum ada foto bukti yang selesai diunggah untuk laporan ini.</Alert>
        {pendingCount > 0 && (
          <Alert severity='warning'>
            {pendingCount} foto masih berstatus pending (proses unggah belum selesai). Jalankan sinkronisasi /
            unggah ulang foto dari perangkat surveyor.
          </Alert>
        )}
      </Stack>
    )
  }

  return (
    <Stack spacing={1.5}>
      {pendingCount > 0 && (
        <Alert severity='warning'>
          {pendingCount} percobaan unggah lama masih berstatus pending dan tidak ditampilkan. Foto yang berhasil
          tersimpan ada di bawah ini.
        </Alert>
      )}
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 1.5 }}>
        {completed.map(item => (
          <EvidenceCard key={item.id} item={item} />
        ))}
      </Box>
    </Stack>
  )
}
