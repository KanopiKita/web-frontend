'use client'

import { useState } from 'react'

import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Chip from '@mui/material/Chip'
import CircularProgress from '@mui/material/CircularProgress'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogTitle from '@mui/material/DialogTitle'
import IconButton from '@mui/material/IconButton'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'

import type { Polygon } from 'geojson'

import { useCan } from '@/features/access/hooks/useAccess'
import { readBoundaryFiles } from '../api'
import { areaError } from '../errors'
import { useAreaZoneMutations, useAreaZones } from '../hooks/useAreaDetail'
import { areaHectares, formatHectares, parseGeoJson } from '../lib'
import type { AreaZone } from '../types'

const ZoneDialog = ({
  areaId,
  zone,
  onClose
}: {
  areaId: string
  zone: AreaZone | 'new'
  onClose: () => void
}) => {
  const editing = zone !== 'new'
  const [name, setName] = useState(editing ? zone.name : '')
  const [polygon, setPolygon] = useState<Polygon | null>(editing ? zone.geojson_polygon : null)
  const [geojsonText, setGeojsonText] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [reading, setReading] = useState(false)
  const mutations = useAreaZoneMutations(areaId)

  const handleFiles = async (files: File[]) => {
    setError(null)
    setReading(true)
    try {
      const layers = await readBoundaryFiles(files)
      const polygons = layers.flatMap(layer => layer.geometry.coordinates)
      if (polygons.length !== 1) {
        throw new Error('Zona harus berupa satu polygon. Pisahkan polygon menjadi zona terpisah.')
      }
      setPolygon({ type: 'Polygon', coordinates: polygons[0] })
    } catch (readError) {
      setError(areaError(readError))
    } finally {
      setReading(false)
    }
  }

  const save = async () => {
    setError(null)
    if (name.trim().length < 2) {
      setError('Nama zona minimal 2 karakter.')
      return
    }
    let geometry = polygon
    if (geojsonText.trim()) {
      try {
        const parsed = parseGeoJson(JSON.parse(geojsonText))
        const polygons = parsed.type === 'Polygon' ? [parsed.coordinates] : parsed.coordinates
        if (polygons.length !== 1) throw new Error('Zona harus berupa satu polygon.')
        geometry = { type: 'Polygon', coordinates: polygons[0] }
      } catch (parseError) {
        setError(parseError instanceof Error ? parseError.message : 'GeoJSON tidak valid.')
        return
      }
    }
    if (!geometry) {
      setError('Unggah file shapefile/GeoJSON atau tempel GeoJSON polygon zona terlebih dahulu.')
      return
    }
    try {
      if (editing) {
        await mutations.update.mutateAsync({
          zoneId: zone.id,
          input: { name: name.trim(), geojson_polygon: geometry }
        })
      } else {
        await mutations.create.mutateAsync({ name: name.trim(), geojson_polygon: geometry })
      }
      onClose()
    } catch (saveError) {
      setError(areaError(saveError))
    }
  }

  const pending = mutations.create.isPending || mutations.update.isPending

  return (
    <Dialog open onClose={onClose} maxWidth='sm' fullWidth>
      <DialogTitle>{editing ? 'Edit Zona Kawasan' : 'Tambah Zona Kawasan'}</DialogTitle>
      <DialogContent dividers sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
        {error && <Alert severity='error'>{error}</Alert>}
        <TextField
          fullWidth
          label='Nama Zona'
          value={name}
          onChange={event => setName(event.target.value)}
          required
        />
        <Box>
          <Typography variant='subtitle2' sx={{ mb: 0.5 }}>
            Geometri Zona
          </Typography>
          <Typography variant='caption' color='text.secondary' display='block' sx={{ mb: 1 }}>
            Impor dari .zip shapefile (.shp/.shx/.dbf/.prj) atau .geojson, bisa juga memilih keempat file SHP
            sekaligus. Zona harus berupa satu polygon di dalam batas kawasan.
          </Typography>
          <Button variant='outlined' component='label' size='small' disabled={reading}>
            {reading ? 'Membaca file...' : 'Pilih File Zona'}
            <input
              hidden
              type='file'
              multiple
              accept='.zip,.geojson,.json,.shp,.shx,.dbf,.prj'
              onChange={event => {
                const files = Array.from(event.target.files ?? [])
                if (files.length) void handleFiles(files)
                event.target.value = ''
              }}
            />
          </Button>
          {polygon && (
            <Chip
              size='small'
              color='success'
              sx={{ ml: 1 }}
              label={`Polygon siap · ${formatHectares(areaHectares(polygon))}`}
            />
          )}
        </Box>
        <TextField
          fullWidth
          multiline
          minRows={3}
          label='Atau tempel GeoJSON Polygon (opsional)'
          placeholder='{"type":"Polygon","coordinates":[[...]]}'
          value={geojsonText}
          onChange={event => setGeojsonText(event.target.value)}
        />
      </DialogContent>
      <DialogActions sx={{ p: 2.5 }}>
        <Button onClick={onClose} disabled={pending} sx={{ textTransform: 'none' }}>
          Batal
        </Button>
        <Button variant='contained' onClick={() => void save()} disabled={pending || reading} sx={{ textTransform: 'none' }}>
          {pending ? 'Menyimpan...' : 'Simpan Zona'}
        </Button>
      </DialogActions>
    </Dialog>
  )
}

export default function AreaZonesPanel({ areaId }: { areaId: string }) {
  const can = useCan()
  const canCreate = can('areas.zones.create')
  const canUpdate = can('areas.zones.update')
  const zones = useAreaZones(areaId)
  const mutations = useAreaZoneMutations(areaId)
  const [dialog, setDialog] = useState<AreaZone | 'new' | null>(null)
  const [error, setError] = useState<string | null>(null)

  const removeZone = async (zone: AreaZone) => {
    if (!window.confirm(`Hapus zona "${zone.name}"?`)) return
    setError(null)
    try {
      await mutations.remove.mutateAsync(zone.id)
    } catch (removeError) {
      setError(areaError(removeError))
    }
  }

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 2, flexWrap: 'wrap' }}>
        <Box>
          <Typography variant='subtitle1' sx={{ fontWeight: 700 }}>
            Zona Kawasan
          </Typography>
          <Typography variant='body2' color='text.secondary'>
            Kelola zona di dalam batas kawasan, termasuk impor shapefile/GeoJSON.
          </Typography>
        </Box>
        {canCreate && (
          <Button
            variant='contained'
            startIcon={<i className='ri-add-line' />}
            onClick={() => setDialog('new')}
            sx={{ textTransform: 'none' }}
          >
            Tambah Zona
          </Button>
        )}
      </Box>

      {error && (
        <Alert severity='error' onClose={() => setError(null)}>
          {error}
        </Alert>
      )}
      {zones.isError && <Alert severity='error'>{areaError(zones.error)}</Alert>}

      {zones.isPending ? (
        <Box sx={{ py: 4, textAlign: 'center' }}>
          <CircularProgress size={26} />
        </Box>
      ) : (zones.data ?? []).length === 0 ? (
        <Alert severity='info'>
          Belum ada zona pada kawasan ini. Tambahkan zona dengan menggambar/import shapefile atau GeoJSON.
        </Alert>
      ) : (
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
          {(zones.data ?? []).map(zone => (
            <Box
              key={zone.id}
              sx={{
                p: 2,
                border: '1px solid',
                borderColor: 'divider',
                borderRadius: 2,
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: 2,
                flexWrap: 'wrap'
              }}
            >
              <Box>
                <Typography variant='subtitle2' sx={{ fontWeight: 700 }}>
                  {zone.name}
                </Typography>
                <Typography variant='caption' color='text.secondary'>
                  Luas: {formatHectares(areaHectares(zone.geojson_polygon))}
                </Typography>
              </Box>
              {canUpdate && (
                <Box sx={{ display: 'flex', gap: 1 }}>
                  <Button size='small' variant='outlined' onClick={() => setDialog(zone)} sx={{ textTransform: 'none' }}>
                    Edit
                  </Button>
                  <IconButton
                    size='small'
                    color='error'
                    aria-label={`Hapus zona ${zone.name}`}
                    disabled={mutations.remove.isPending}
                    onClick={() => void removeZone(zone)}
                  >
                    <i className='ri-delete-bin-line' />
                  </IconButton>
                </Box>
              )}
            </Box>
          ))}
        </Box>
      )}

      {dialog && <ZoneDialog areaId={areaId} zone={dialog} onClose={() => setDialog(null)} />}
    </Box>
  )
}
