'use client'

import { useMemo, useState } from 'react'

import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Chip from '@mui/material/Chip'
import CircularProgress from '@mui/material/CircularProgress'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogTitle from '@mui/material/DialogTitle'
import FormControlLabel from '@mui/material/FormControlLabel'
import IconButton from '@mui/material/IconButton'
import MenuItem from '@mui/material/MenuItem'
import Stack from '@mui/material/Stack'
import Switch from '@mui/material/Switch'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'

import type { Polygon } from 'geojson'

import { useCan } from '@/features/access/hooks/useAccess'
import { readBoundaryFiles } from '../api'
import { areaError } from '../errors'
import { useAreaZoneMutations, useAreaZones } from '../hooks/useAreaDetail'
import { areaHectares, formatHectares, parseGeoJson } from '../lib'
import type { AreaZone } from '../types'

function formatRupiah(value?: string | number | null) {
  if (value == null || Number(value) <= 0) return 'Belum diatur'
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0
  }).format(Number(value))
}

const STATUS_META: Record<string, { label: string; color: 'default' | 'success' | 'warning' | 'info' }> = {
  UNAVAILABLE: { label: 'Nonaktif', color: 'default' },
  ELIGIBLE: { label: 'Tersedia', color: 'success' },
  RESERVED: { label: 'Dipesan', color: 'warning' },
  ADOPTED: { label: 'Terjual', color: 'info' }
}

function descendantIds(zones: AreaZone[], rootId: string): Set<string> {
  const result = new Set<string>()
  let changed = true
  while (changed) {
    changed = false
    zones.forEach(zone => {
      if (zone.parentZoneId && (zone.parentZoneId === rootId || result.has(zone.parentZoneId)) && !result.has(zone.id)) {
        result.add(zone.id)
        changed = true
      }
    })
  }
  return result
}

const ZoneDialog = ({
  areaId,
  zone,
  allZones,
  onClose
}: {
  areaId: string
  zone: AreaZone | 'new'
  allZones: AreaZone[]
  onClose: () => void
}) => {
  const editing = zone !== 'new'
  const [name, setName] = useState(editing ? zone.name : '')
  const [description, setDescription] = useState(editing ? zone.description ?? '' : '')
  const [parentZoneId, setParentZoneId] = useState(editing ? zone.parentZoneId ?? '' : '')
  const [price, setPrice] = useState(
    editing && zone.adoptionPrice != null ? String(Number(zone.adoptionPrice)) : ''
  )
  const [isSellable, setIsSellable] = useState(
    editing ? zone.adoptionStatus === 'ELIGIBLE' || zone.adoptionStatus === 'RESERVED' || zone.adoptionStatus === 'ADOPTED' : false
  )
  const [polygon, setPolygon] = useState<Polygon | null>(editing ? zone.geojson_polygon : null)
  const [geojsonText, setGeojsonText] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [reading, setReading] = useState(false)
  const mutations = useAreaZoneMutations(areaId)

  const parentOptions = useMemo(() => {
    if (!editing) return allZones
    const excluded = descendantIds(allZones, zone.id)
    excluded.add(zone.id)
    return allZones.filter(item => !excluded.has(item.id))
  }, [allZones, editing, zone])

  const handleFiles = async (files: File[]) => {
    setError(null)
    setReading(true)
    try {
      const layers = await readBoundaryFiles(files)
      const polygons = layers.flatMap(layer => layer.geometry.coordinates)
      if (polygons.length !== 1) {
        throw new Error('Sub-area harus berupa satu polygon. Pisahkan polygon menjadi sub-area terpisah.')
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
      setError('Nama sub-area minimal 2 karakter.')
      return
    }
    let geometry = polygon
    if (geojsonText.trim()) {
      try {
        const parsed = parseGeoJson(JSON.parse(geojsonText))
        const polygons = parsed.type === 'Polygon' ? [parsed.coordinates] : parsed.coordinates
        if (polygons.length !== 1) throw new Error('Sub-area harus berupa satu polygon.')
        geometry = { type: 'Polygon', coordinates: polygons[0] }
      } catch (parseError) {
        setError(parseError instanceof Error ? parseError.message : 'GeoJSON tidak valid.')
        return
      }
    }
    if (!geometry) {
      setError('Unggah file shapefile/GeoJSON atau tempel GeoJSON polygon sub-area terlebih dahulu.')
      return
    }
    const parsedPrice = price.trim() === '' ? null : Number(price)
    if (parsedPrice !== null && (!Number.isFinite(parsedPrice) || parsedPrice < 0)) {
      setError('Harga adopsi harus berupa angka tidak negatif.')
      return
    }
    if (isSellable && (!parsedPrice || parsedPrice <= 0)) {
      setError('Isi harga adopsi lebih dari 0 sebelum mengaktifkan sub-area untuk dijual.')
      return
    }
    const payload = {
      name: name.trim(),
      description: description.trim() || null,
      parent_zone_id: parentZoneId || null,
      adoption_price: parsedPrice,
      is_sellable: isSellable,
      publication_status: isSellable ? ('PUBLISHED' as const) : ('UNPUBLISHED' as const),
      geojson_polygon: geometry
    }
    try {
      if (editing) {
        await mutations.update.mutateAsync({ zoneId: zone.id, input: payload })
      } else {
        await mutations.create.mutateAsync(payload)
      }
      onClose()
    } catch (saveError) {
      setError(areaError(saveError))
    }
  }

  const pending = mutations.create.isPending || mutations.update.isPending

  return (
    <Dialog open onClose={onClose} maxWidth='sm' fullWidth>
      <DialogTitle>{editing ? 'Edit Sub-area' : 'Tambah Sub-area'}</DialogTitle>
      <DialogContent dividers sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
        {error && <Alert severity='error'>{error}</Alert>}
        <TextField
          fullWidth
          label='Nama Sub-area'
          value={name}
          onChange={event => setName(event.target.value)}
          required
        />
        <TextField
          fullWidth
          multiline
          minRows={2}
          label='Deskripsi (opsional)'
          value={description}
          onChange={event => setDescription(event.target.value)}
        />
        <TextField
          select
          fullWidth
          label='Induk Sub-area'
          value={parentZoneId}
          onChange={event => setParentZoneId(event.target.value)}
          helperText='Pilih sub-area induk untuk membuat sub-area bertingkat, atau biarkan langsung di bawah kawasan.'
        >
          <MenuItem value=''>Langsung di bawah kawasan</MenuItem>
          {parentOptions.map(item => (
            <MenuItem key={item.id} value={item.id}>
              {item.name}
            </MenuItem>
          ))}
        </TextField>
        <TextField
          fullWidth
          type='number'
          label='Harga Adopsi Sub-area (Rp)'
          placeholder='Contoh: 200000000'
          value={price}
          onChange={event => setPrice(event.target.value)}
          helperText='Harga berlaku untuk seluruh sub-area, termasuk semua pohon layak di dalamnya.'
        />
        <FormControlLabel
          control={<Switch checked={isSellable} onChange={(_, checked) => setIsSellable(checked)} />}
          label='Tampilkan di katalog & tersedia untuk diadopsi'
        />
        <Box>
          <Typography variant='subtitle2' sx={{ mb: 0.5 }}>
            Geometri Sub-area
          </Typography>
          <Typography variant='caption' color='text.secondary' display='block' sx={{ mb: 1 }}>
            Impor dari .zip shapefile atau .geojson, atau tempel GeoJSON Polygon. Sub-area harus berada di dalam
            batas kawasan dan di dalam polygon induknya, serta tidak overlap dengan sub-area lain pada induk yang sama.
          </Typography>
          <Button variant='outlined' component='label' size='small' disabled={reading}>
            {reading ? 'Membaca file...' : 'Pilih File Sub-area'}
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
          minRows={2}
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
          {pending ? 'Menyimpan...' : 'Simpan Sub-area'}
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

  const allZones = useMemo(() => zones.data ?? [], [zones.data])

  const roots = useMemo(() => {
    const ids = new Set(allZones.map(zone => zone.id))
    return allZones.filter(zone => !zone.parentZoneId || !ids.has(zone.parentZoneId))
  }, [allZones])

  const childrenOf = (parentId: string) => allZones.filter(zone => zone.parentZoneId === parentId)

  const removeZone = async (zone: AreaZone) => {
    if (!window.confirm(`Hapus sub-area "${zone.name}"?`)) return
    setError(null)
    try {
      await mutations.remove.mutateAsync(zone.id)
    } catch (removeError) {
      setError(areaError(removeError))
    }
  }

  const renderZone = (zone: AreaZone, depth = 0) => {
    const meta = STATUS_META[zone.adoptionStatus || 'UNAVAILABLE'] || STATUS_META.UNAVAILABLE
    const children = childrenOf(zone.id)

    return (
      <Box key={zone.id} sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
        <Box
          sx={{
            ml: depth * 3,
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
            <Stack direction='row' spacing={1} alignItems='center' flexWrap='wrap' useFlexGap>
              <Typography variant='subtitle2' sx={{ fontWeight: 700 }}>
                {zone.name}
              </Typography>
              <Chip label={meta.label} color={meta.color} size='small' sx={{ fontWeight: 600 }} />
              {depth > 0 && <Chip label='Sub-area bertingkat' size='small' variant='outlined' />}
            </Stack>
            {zone.description && (
              <Typography variant='caption' color='text.secondary' display='block'>
                {zone.description}
              </Typography>
            )}
            <Typography variant='caption' color='text.secondary' display='block'>
              Luas: {zone.luas_ha != null ? formatHectares(zone.luas_ha) : formatHectares(areaHectares(zone.geojson_polygon))} •{' '}
              {zone.tree_count ?? 0} pohon tersedia • Harga: {formatRupiah(zone.adoptionPrice)}
            </Typography>
          </Box>
          {canUpdate && (
            <Box sx={{ display: 'flex', gap: 1 }}>
              <Button
                size='small'
                variant='outlined'
                disabled={zone.adoptionStatus === 'RESERVED' || zone.adoptionStatus === 'ADOPTED'}
                onClick={() => setDialog(zone)}
                sx={{ textTransform: 'none' }}
              >
                Edit
              </Button>
              <IconButton
                size='small'
                color='error'
                aria-label={`Hapus sub-area ${zone.name}`}
                disabled={mutations.remove.isPending || zone.adoptionStatus === 'RESERVED' || zone.adoptionStatus === 'ADOPTED'}
                onClick={() => void removeZone(zone)}
              >
                <i className='ri-delete-bin-line' />
              </IconButton>
            </Box>
          )}
        </Box>
        {children.map(child => renderZone(child, depth + 1))}
      </Box>
    )
  }

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 2, flexWrap: 'wrap' }}>
        <Box>
          <Typography variant='subtitle1' sx={{ fontWeight: 700 }}>
            Sub-area Kawasan
          </Typography>
          <Typography variant='body2' color='text.secondary'>
            Kelola sub-area bertingkat dengan polygon sendiri, harga adopsi, dan status jual.
          </Typography>
        </Box>
        {canCreate && (
          <Button
            variant='contained'
            startIcon={<i className='ri-add-line' />}
            onClick={() => setDialog('new')}
            sx={{ textTransform: 'none' }}
          >
            Tambah Sub-area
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
      ) : allZones.length === 0 ? (
        <Alert severity='info'>
          Belum ada sub-area pada kawasan ini. Tambahkan sub-area dengan menggambar/import shapefile atau GeoJSON.
        </Alert>
      ) : (
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
          {roots.map(zone => renderZone(zone))}
        </Box>
      )}

      {dialog && (
        <ZoneDialog
          areaId={areaId}
          zone={dialog}
          allZones={allZones}
          onClose={() => setDialog(null)}
        />
      )}
    </Box>
  )
}
