'use client'

import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Chip from '@mui/material/Chip'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogTitle from '@mui/material/DialogTitle'
import Typography from '@mui/material/Typography'

import dynamic from 'next/dynamic'

import { formatDate } from '@/utils/format'

import type { SurveyTreeDto } from '../types'

const SurveyLocationMap = dynamic(() => import('./SurveyLocationMap'), {
  ssr: false,
  loading: () => (
    <Box sx={{ height: 300, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <Typography variant='caption' color='text.secondary'>Memuat peta…</Typography>
    </Box>
  )
})

const healthLabel: Record<string, string> = {
  HEALTHY: 'Sehat',
  ATTENTION: 'Kurang Sehat / Perlu Perhatian',
  UNHEALTHY: 'Tidak Sehat',
  CRITICAL: 'Kritis',
  DEAD: 'Mati',
  UNASSESSED: 'Belum Dinilai'
}

const healthColor = (status?: string | null): 'success' | 'warning' | 'error' | 'default' => {
  const value = String(status || '').toUpperCase()
  if (value === 'HEALTHY') return 'success'
  if (value === 'ATTENTION' || value === 'UNHEALTHY') return 'warning'
  if (value === 'CRITICAL' || value === 'DEAD') return 'error'
  return 'default'
}

const formatReading = (value: unknown) =>
  value === null || value === undefined || value === '' ? '-' : String(value)

export default function SurveyTreeDetailDialog({
  tree,
  onClose
}: {
  tree: SurveyTreeDto | null
  onClose: () => void
}) {
  const measurements = tree?.measurements ?? []
  const latest = measurements[0]

  return (
    <Dialog open={Boolean(tree)} onClose={onClose} maxWidth='sm' fullWidth>
      <DialogTitle sx={{ fontWeight: 700 }}>Hasil Survei Pohon {tree?.treeCode ?? ''}</DialogTitle>
      <DialogContent dividers sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
        {tree && (
          <>
            <SurveyLocationMap
              latitude={typeof tree.latitude === 'number' ? tree.latitude : tree.latitude ? Number(tree.latitude) : null}
              longitude={typeof tree.longitude === 'number' ? tree.longitude : tree.longitude ? Number(tree.longitude) : null}
              label={tree.treeCode}
              height={280}
            />
            <Box sx={{ p: 2, bgcolor: 'action.hover', borderRadius: 1.5 }}>
              <Typography variant='subtitle1' sx={{ fontWeight: 700, color: '#176B4D' }}>
                🌲 {tree.species?.localName || '-'}
              </Typography>
              <Typography variant='caption' sx={{ fontStyle: 'italic', color: 'text.secondary' }}>
                {tree.species?.scientificName || '-'}
              </Typography>
              <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', mt: 1 }}>
                <Chip
                  size='small'
                  label={healthLabel[String(tree.healthStatus ?? '').toUpperCase()] || tree.healthStatus || 'Belum Dinilai'}
                  color={healthColor(tree.healthStatus)}
                />
                <Chip size='small' variant='outlined' label={`Adopsi: ${tree.adoptionStatus || '-'}`} />
              </Box>
            </Box>

            <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 1.5 }}>
              <Box>
                <Typography variant='caption' color='text.secondary'>Diameter (cm)</Typography>
                <Typography variant='body2' sx={{ fontWeight: 700 }}>
                  {formatReading(tree.dbh_cm ?? latest?.dbhCm)} cm
                </Typography>
              </Box>
              <Box>
                <Typography variant='caption' color='text.secondary'>Tinggi (m)</Typography>
                <Typography variant='body2' sx={{ fontWeight: 700 }}>
                  {formatReading(tree.height_m ?? latest?.heightM)} m
                </Typography>
              </Box>
              <Box>
                <Typography variant='caption' color='text.secondary'>Terakhir dimonitor</Typography>
                <Typography variant='body2' sx={{ fontWeight: 700 }}>
                  {tree.last_monitored_at
                    ? formatDate(tree.last_monitored_at)
                    : latest?.measuredAt
                      ? formatDate(latest.measuredAt)
                      : 'Belum pernah dimonitor'}
                </Typography>
              </Box>
              <Box>
                <Typography variant='caption' color='text.secondary'>Jumlah monitoring</Typography>
                <Typography variant='body2' sx={{ fontWeight: 700 }}>
                  {tree.monitoring_count ?? measurements.length}×
                </Typography>
              </Box>
            </Box>

            <Box>
              <Typography variant='subtitle2' sx={{ fontWeight: 700, mb: 1 }}>
                Riwayat Pengukuran Terbaru
              </Typography>
              {measurements.length === 0 ? (
                <Alert severity='info'>Belum ada hasil pengukuran untuk pohon ini.</Alert>
              ) : (
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                  {measurements.map((row, index) => (
                    <Box
                      key={row.id ?? index}
                      sx={{ p: 1.5, border: '1px solid', borderColor: 'divider', borderRadius: 1.5 }}
                    >
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 1, flexWrap: 'wrap' }}>
                        <Typography variant='caption' sx={{ fontWeight: 700 }}>
                          {row.measuredAt ? formatDate(row.measuredAt) : '-'}
                        </Typography>
                        <Chip
                          size='small'
                          label={healthLabel[String(row.healthStatus ?? '').toUpperCase()] || row.healthStatus || '-'}
                          color={healthColor(row.healthStatus)}
                        />
                      </Box>
                      <Typography variant='body2' sx={{ mt: 0.5 }}>
                        Diameter: <strong>{formatReading(row.dbhCm)} cm</strong> • Tinggi:{' '}
                        <strong>{formatReading(row.heightM)} m</strong>
                      </Typography>
                      {row.notes && (
                        <Typography variant='caption' color='text.secondary' display='block' sx={{ mt: 0.5 }}>
                          Catatan: {row.notes}
                        </Typography>
                      )}
                    </Box>
                  ))}
                </Box>
              )}
            </Box>
          </>
        )}
      </DialogContent>
      <DialogActions sx={{ p: 2.5 }}>
        <Button variant='contained' onClick={onClose} sx={{ bgcolor: '#176B4D', textTransform: 'none' }}>
          Tutup
        </Button>
      </DialogActions>
    </Dialog>
  )
}
