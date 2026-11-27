'use client'

import { useEffect, useState } from 'react'
import { Alert, Box, Button, Card, CardContent, CircularProgress, Dialog, DialogContent, DialogTitle, Grid, Typography } from '@mui/material'
import { KanopiApi } from '@/libs/apiClient'

export default function EvidencePage() {
  const [evidence, setEvidence] = useState<any[]>([])
  const [areas, setAreas] = useState<any[]>([])
  const [selected, setSelected] = useState<any>(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)
  const [urls, setUrls] = useState<Record<string, string>>({})
  const [mediaErrors, setMediaErrors] = useState<Record<string, string>>({})

  useEffect(() => {
    let active = true
    Promise.all([KanopiApi.getEvidence(), KanopiApi.getAdminAreas()])
      .then(async ([items, areaList]) => {
        if (!active) return
        setEvidence(items)
        setAreas(areaList)
        await Promise.allSettled(items.filter(item => item.mime.startsWith('image/')).map(async item => {
          try {
            const result = await KanopiApi.getEvidenceUrl(item.id)
            if (active) setUrls(prev => ({ ...prev, [item.id]: result.url }))
          } catch (err: any) {
            if (active) setMediaErrors(prev => ({ ...prev, [item.id]: err.message || 'Foto gagal dimuat.' }))
          }
        }))
      })
      .catch(err => { if (active) setError(err.message || 'Gagal memuat bukti lapangan.') })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [])

  return <Box sx={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
    <Typography variant='h5'>Dokumen Legalitas & Bukti Lapangan</Typography>
    {error && <Alert severity='error'>{error}</Alert>}
    {loading && <CircularProgress />}
    {!loading && !error && evidence.length === 0 && <Alert severity='info'>Belum ada bukti lapangan yang selesai diunggah.</Alert>}
    <Grid container spacing={3}>
      {evidence.map(item => <Grid key={item.id} size={{ xs: 12, sm: 6, md: 4 }}>
        <Card>
          {urls[item.id] && <Box component='img' src={urls[item.id]} alt={`Bukti ${item.id}`} sx={{ width: '100%', height: 180, objectFit: 'cover' }} onError={() => setMediaErrors(prev => ({ ...prev, [item.id]: 'Foto gagal dimuat. Muat ulang untuk memperbarui akses.' }))} />}
          <CardContent>
            {mediaErrors[item.id] && <Alert severity='warning'>{mediaErrors[item.id]}</Alert>}
            <Typography>{item.submission?.assignment?.area?.name || '—'}</Typography>
            <Typography variant='body2'>Petugas: {item.submission?.author?.name || '—'}</Typography>
            <Typography variant='body2'>{new Date(item.capturedAt).toLocaleString('id-ID')}</Typography>
            <Button onClick={() => setSelected(item)}>Lihat metadata bukti</Button>
          </CardContent>
        </Card>
      </Grid>)}
    </Grid>
    <Typography variant='h6'>Arsip Legalitas Kawasan</Typography>
    {areas.map(area => <Card key={area.id}><CardContent>
      <Typography>{area.name}</Typography>
      <Typography variant='body2'>Status legalitas: {area.legalStatus || 'Belum tersedia'}</Typography>
      {area.legalDocUrls?.length ? area.legalDocUrls.map((url: string, index: number) => /^https?:\/\//i.test(url) && <Button key={url} href={url} target='_blank' rel='noopener noreferrer'>Buka dokumen {index + 1}</Button>) : <Typography variant='body2'>Dokumen belum tersedia.</Typography>}
    </CardContent></Card>)}
    <Dialog open={!!selected} onClose={() => setSelected(null)} fullWidth>
      <DialogTitle>Metadata Bukti Lapangan</DialogTitle>
      <DialogContent>
        {selected && <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          <Typography>Koordinat perangkat: {selected.lat}, {selected.lon}</Typography>
          <Typography>Akurasi: ±{selected.accuracyM} m</Typography>
          <Typography>Waktu rekam: {new Date(selected.capturedAt).toLocaleString('id-ID')}</Typography>
          <Typography>Tipe tugas: {selected.submission?.taskType}</Typography>
          <Typography sx={{ overflowWrap: 'anywhere' }}>SHA-256 tersimpan: {selected.checksumSha256}</Typography>
          <Typography variant='caption'>Metadata ditampilkan sesuai rekaman backend. Tidak menyatakan validasi EXIF atau kesesuaian polygon.</Typography>
          <Button onClick={() => setSelected(null)}>Tutup</Button>
        </Box>}
      </DialogContent>
    </Dialog>
  </Box>
}
