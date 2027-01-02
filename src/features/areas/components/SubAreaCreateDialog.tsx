'use client'

import { useEffect, useState } from 'react'

import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Chip from '@mui/material/Chip'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogTitle from '@mui/material/DialogTitle'
import FormControlLabel from '@mui/material/FormControlLabel'
import MenuItem from '@mui/material/MenuItem'
import Switch from '@mui/material/Switch'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'

import type { Polygon } from 'geojson'

import { readBoundaryFiles } from '../api'
import { areaError } from '../errors'
import { areaHectares, formatHectares, parseGeoJson } from '../lib'
import type { AreaZone, AreaZoneInput } from '../types'

export interface SubAreaMetaInput {
  name: string
  description: string | null
  parent_zone_id: string | null
  adoption_price: number | null
  is_sellable: boolean
  publication_status: 'UNPUBLISHED' | 'PUBLISHED'
}

interface SubAreaCreateDialogProps {
  open: boolean
  zones: AreaZone[]
  onClose: () => void
  onSubmit: (meta: SubAreaMetaInput, geometry: Polygon | null) => Promise<void>
  onDrawInstead: (meta: SubAreaMetaInput) => void
}

export default function SubAreaCreateDialog({
  open,
  zones,
  onClose,
  onSubmit,
  onDrawInstead
}: SubAreaCreateDialogProps) {
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [parentZoneId, setParentZoneId] = useState('')
  const [price, setPrice] = useState('')
  const [isSellable, setIsSellable] = useState(true)
  const [polygon, setPolygon] = useState<Polygon | null>(null)
  const [geojsonText, setGeojsonText] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [reading, setReading] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    if (!open) return
    setName('')
    setDescription('')
    setParentZoneId('')
    setPrice('')
    setIsSellable(true)
    setPolygon(null)
    setGeojsonText('')
    setError(null)
  }, [open])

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

  const buildMeta = (): SubAreaMetaInput | null => {
    if (name.trim().length < 2) {
      setError('Nama sub-area minimal 2 karakter.')
      return null
    }
    const parsedPrice = price.trim() === '' ? null : Number(price)
    if (parsedPrice !== null && (!Number.isFinite(parsedPrice) || parsedPrice < 0)) {
      setError('Harga adopsi harus berupa angka tidak negatif.')
      return null
    }
    if (isSellable && (!parsedPrice || parsedPrice <= 0)) {
      setError('Isi harga adopsi lebih dari 0 sebelum mengaktifkan sub-area untuk dijual.')
      return null
    }
    return {
      name: name.trim(),
      description: description.trim() || null,
      parent_zone_id: parentZoneId || null,
      adoption_price: parsedPrice,
      is_sellable: isSellable,
      publication_status: isSellable ? 'PUBLISHED' : 'UNPUBLISHED'
    }
  }

  const handleSubmit = async () => {
    setError(null)
    const meta = buildMeta()
    if (!meta) return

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
      onDrawInstead(meta)
      return
    }

    setSubmitting(true)
    try {
      await onSubmit(meta, geometry)
    } catch (submitError) {
      setError(areaError(submitError))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <Dialog open={open} onClose={submitting ? undefined : onClose} maxWidth='sm' fullWidth>
      <DialogTitle component='div'>
        <Typography variant='h6' component='span' sx={{ fontWeight: 700, display: 'block' }}>
          Buat Sub Area Baru
        </Typography>
      </DialogTitle>
      <DialogContent dividers sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
        {error && <Alert severity='error'>{error}</Alert>}
        <TextField
          fullWidth
          label='Nama Sub Area'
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
          label='Induk Sub Area'
          value={parentZoneId}
          onChange={event => setParentZoneId(event.target.value)}
        >
          <MenuItem value=''>Langsung di bawah kawasan</MenuItem>
          {zones.map(zone => (
            <MenuItem key={zone.id} value={zone.id}>
              {zone.name}
            </MenuItem>
          ))}
        </TextField>
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' },
            gap: 2,
            alignItems: 'center'
          }}
        >
          <TextField
            fullWidth
            type='number'
            label='Harga Adopsi Sub Area (Rp)'
            placeholder='Contoh: 200000000'
            value={price}
            onChange={event => setPrice(event.target.value)}
          />
          <FormControlLabel
            control={<Switch checked={isSellable} onChange={(_, checked) => setIsSellable(checked)} />}
            label='Tampilkan di katalog & tersedia'
          />
        </Box>
        <Box sx={{ p: 2, border: '1px dashed', borderColor: 'divider', borderRadius: 1.5 }}>
          <Typography variant='subtitle2' sx={{ fontWeight: 700, mb: 0.5 }}>
            Import Polygon (opsional)
          </Typography>
          <Typography variant='caption' color='text.secondary' display='block' sx={{ mb: 1.5 }}>
            Jika tidak mengunggah file atau GeoJSON, setelah klik Simpan Anda akan diarahkan menggambar polygon
            sub-area langsung di peta.
          </Typography>
          <Button variant='outlined' component='label' size='small' disabled={reading || submitting}>
            {reading ? 'Membaca file...' : 'Pilih File SHP / GeoJSON'}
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
        <Button onClick={onClose} disabled={submitting || reading} sx={{ textTransform: 'none' }}>
          Batal
        </Button>
        <Button
          variant='contained'
          onClick={() => void handleSubmit()}
          disabled={submitting || reading}
          sx={{ textTransform: 'none', bgcolor: '#176B4D', '&:hover': { bgcolor: '#104D39' } }}
        >
          {submitting ? 'Menyimpan...' : polygon ? 'Simpan Sub Area' : 'Lanjut Gambar di Peta'}
        </Button>
      </DialogActions>
    </Dialog>
  )
}
