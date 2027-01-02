'use client'

import { useEffect, useMemo, useRef, useState } from 'react'

import Map, { Layer, Marker, NavigationControl, Source } from 'react-map-gl/maplibre'
import type { MapRef } from 'react-map-gl/maplibre'
import type { StyleSpecification } from 'maplibre-gl'

import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Chip from '@mui/material/Chip'
import Stack from '@mui/material/Stack'
import ToggleButton from '@mui/material/ToggleButton'
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup'
import Typography from '@mui/material/Typography'

import 'maplibre-gl/dist/maplibre-gl.css'

interface SurveyLocationMapProps {
  latitude: number | null
  longitude: number | null
  label?: string
  areaBoundary?: unknown
  height?: number
}

function isValidCoord(latitude: number | null, longitude: number | null) {
  return (
    latitude !== null &&
    longitude !== null &&
    Number.isFinite(latitude) &&
    Number.isFinite(longitude) &&
    Math.abs(latitude) <= 90 &&
    Math.abs(longitude) <= 180
  )
}

export default function SurveyLocationMap({
  latitude,
  longitude,
  label,
  areaBoundary,
  height = 360
}: SurveyLocationMapProps) {
  const mapRef = useRef<MapRef>(null)
  const [ready, setReady] = useState(false)
  const [basemap, setBasemap] = useState<'satellite' | 'streets'>('satellite')
  const [error, setError] = useState<string | null>(null)
  const valid = isValidCoord(latitude, longitude)

  const mapStyle = useMemo<StyleSpecification>(
    () => ({
      version: 8,
      sources: {
        base: {
          type: 'raster',
          tiles: [
            basemap === 'satellite'
              ? 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}'
              : 'https://tile.openstreetmap.org/{z}/{x}/{y}.png'
          ],
          tileSize: 256,
          attribution: basemap === 'satellite' ? 'Esri World Imagery' : '© OpenStreetMap contributors'
        }
      },
      layers: [{ id: 'base', type: 'raster', source: 'base' }]
    }),
    [basemap]
  )

  useEffect(() => {
    if (!ready || !valid || latitude === null || longitude === null) return
    mapRef.current?.flyTo({ center: [longitude, latitude], zoom: 17, duration: 0 })
  }, [ready, valid, latitude, longitude])

  if (!valid) {
    return (
      <Alert severity='warning'>
        Koordinat pohon belum tersedia. Titik lokasi akan tampil setelah pohon memiliki koordinat GPS/WebGIS.
      </Alert>
    )
  }

  const boundaryFeature =
    areaBoundary && typeof areaBoundary === 'object'
      ? { type: 'Feature' as const, properties: {}, geometry: areaBoundary as never }
      : null

  return (
    <Stack spacing={1}>
      <Stack direction='row' justifyContent='space-between' alignItems='center' flexWrap='wrap' gap={1}>
        <ToggleButtonGroup
          size='small'
          exclusive
          value={basemap}
          onChange={(_, value: 'satellite' | 'streets' | null) => value && setBasemap(value)}
          aria-label='Pilih tampilan peta'
        >
          <ToggleButton value='satellite'>Satelit</ToggleButton>
          <ToggleButton value='streets'>Peta Jalan</ToggleButton>
        </ToggleButtonGroup>
        <Chip size='small' label={`${latitude!.toFixed(6)}, ${longitude!.toFixed(6)}`} variant='outlined' />
      </Stack>
      {error && (
        <Alert severity='warning' onClose={() => setError(null)}>
          {error}
        </Alert>
      )}
      <Box
        sx={{
          height,
          borderRadius: 2,
          overflow: 'hidden',
          border: '1px solid',
          borderColor: 'divider',
          position: 'relative'
        }}
      >
        <Map
          ref={mapRef}
          initialViewState={{ longitude: longitude!, latitude: latitude!, zoom: 17 }}
          mapStyle={mapStyle}
          onLoad={() => setReady(true)}
          onError={() => setError('Peta dasar gagal dimuat. Periksa koneksi atau pilih Peta Jalan.')}
          style={{ width: '100%', height: '100%' }}
        >
          <NavigationControl position='top-right' />
          {boundaryFeature && (
            <Source id='survey-area-boundary' type='geojson' data={boundaryFeature}>
              <Layer
                id='survey-area-fill'
                type='fill'
                paint={{ 'fill-color': '#F59E0B', 'fill-opacity': 0.12 }}
              />
              <Layer
                id='survey-area-line'
                type='line'
                paint={{ 'line-color': '#F59E0B', 'line-width': 1.5, 'line-dasharray': [2, 2] }}
              />
            </Source>
          )}
          <Marker latitude={latitude!} longitude={longitude!} anchor='center'>
            <Box sx={{ position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Box
                sx={{
                  width: 34,
                  height: 34,
                  borderRadius: '50%',
                  bgcolor: 'rgba(23, 107, 77, 0.22)',
                  position: 'absolute'
                }}
              />
              <Box
                title={label || 'Titik pohon'}
                sx={{
                  width: 16,
                  height: 16,
                  borderRadius: '50%',
                  bgcolor: '#176B4D',
                  border: '3px solid #ffffff',
                  boxShadow: '0 0 0 2px rgba(0,0,0,0.35)'
                }}
              />
            </Box>
          </Marker>
        </Map>
        {label && (
          <Box
            sx={{
              position: 'absolute',
              left: 12,
              bottom: 12,
              px: 1.5,
              py: 0.75,
              borderRadius: 1.5,
              bgcolor: 'rgba(255,255,255,0.92)',
              boxShadow: 1
            }}
          >
            <Typography variant='caption' sx={{ fontWeight: 700, color: '#176B4D' }}>
              🌲 {label}
            </Typography>
            <Typography variant='caption' display='block' color='text.secondary'>
              {latitude!.toFixed(6)}, {longitude!.toFixed(6)}
            </Typography>
          </Box>
        )}
      </Box>
      <Typography variant='caption' color='text.secondary'>
        Klik dan geser peta untuk melihat lokasi pohon. Koordinat menggunakan WGS84 (lintang, bujur).
      </Typography>
    </Stack>
  )
}
