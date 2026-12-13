'use client'

import { useState } from 'react'

import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import CircularProgress from '@mui/material/CircularProgress'
import Dialog from '@mui/material/Dialog'
import DialogContent from '@mui/material/DialogContent'
import DialogTitle from '@mui/material/DialogTitle'
import Grid from '@mui/material/Grid'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'

import PageHeader from '@/components/ui/PageHeader'
import { useEvidencePage } from '../hooks/useEvidencePage'
import type { EvidenceItem } from '../types'

const formatDate = (value: string) => new Date(value).toLocaleString('id-ID')

export default function EvidencePage() {
  const page = useEvidencePage()
  const [selected, setSelected] = useState<EvidenceItem | null>(null)

  return (
    <Stack spacing={4}>
      <PageHeader
        title='Dokumen Legalitas & Bukti Lapangan'
        description='Bukti foto ber-geotag, checksum, dan arsip dokumen legalitas kawasan.'
      />

      {page.error && <Alert severity='error'>{page.error instanceof Error ? page.error.message : 'Gagal memuat bukti lapangan.'}</Alert>}
      {page.loading && (
        <Stack alignItems='center' sx={{ py: 8 }}>
          <CircularProgress />
        </Stack>
      )}
      {!page.loading && !page.error && page.evidence.length === 0 && (
        <Alert severity='info'>Belum ada bukti lapangan yang selesai diunggah.</Alert>
      )}

      <Grid container spacing={3}>
        {page.evidence.map(item => (
          <Grid key={item.id} size={{ xs: 12, sm: 6, md: 4 }}>
            <Card>
              {page.urls[item.id] && (
                <Box
                  component='img'
                  src={page.urls[item.id]}
                  alt={`Bukti ${item.id}`}
                  sx={{ width: '100%', height: 180, objectFit: 'cover' }}
                />
              )}
              <CardContent>
                {page.errors[item.id] && <Alert severity='warning'>{page.errors[item.id]}</Alert>}
                <Typography>{item.submission?.assignment?.area?.name || '—'}</Typography>
                <Typography variant='body2'>Petugas: {item.submission?.author?.name || '—'}</Typography>
                <Typography variant='body2'>{formatDate(item.capturedAt)}</Typography>
                <Button onClick={() => setSelected(item)}>Lihat metadata bukti</Button>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      <Typography variant='h6'>Arsip Legalitas Kawasan</Typography>
      {page.areas.map(area => (
        <Card key={area.id}>
          <CardContent>
            <Typography>{area.name}</Typography>
            <Typography variant='body2'>Status legalitas: {area.legalStatus || 'Belum tersedia'}</Typography>
            {area.legalDocUrls?.length ? (
              area.legalDocUrls
                .filter(url => /^https?:\/\//i.test(url))
                .map((url, index) => (
                  <Button key={url} href={url} target='_blank' rel='noopener noreferrer'>
                    Buka dokumen {index + 1}
                  </Button>
                ))
            ) : (
              <Typography variant='body2'>Dokumen belum tersedia.</Typography>
            )}
          </CardContent>
        </Card>
      ))}

      <Dialog open={Boolean(selected)} onClose={() => setSelected(null)} fullWidth>
        <DialogTitle>Metadata Bukti Lapangan</DialogTitle>
        <DialogContent>
          {selected && (
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              <Typography>
                Koordinat perangkat: {selected.lat}, {selected.lon}
              </Typography>
              <Typography>Akurasi: ±{selected.accuracyM} m</Typography>
              <Typography>Waktu rekam: {formatDate(selected.capturedAt)}</Typography>
              <Typography>Tipe tugas: {selected.submission?.taskType}</Typography>
              <Typography sx={{ overflowWrap: 'anywhere' }}>SHA-256 tersimpan: {selected.checksumSha256}</Typography>
              <Typography variant='caption'>
                Metadata ditampilkan sesuai rekaman backend. Tidak menyatakan validasi EXIF atau kesesuaian polygon.
              </Typography>
              <Button onClick={() => setSelected(null)}>Tutup</Button>
            </Box>
          )}
        </DialogContent>
      </Dialog>
    </Stack>
  )
}
