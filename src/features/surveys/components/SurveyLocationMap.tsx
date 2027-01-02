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
  surveyLatitude?: number | null
  surveyLongitude?: number | null
  surveyLabel?: string
  areaBoundary?: unknown
  height?: number
}

function isValidCoord(latitude: number | null | undefined, longitude: number | null | undefined) {
  return (
    latitude !== null &&
    latitude !== undefined &&
    longitude !== null &&
    longitude !== undefined &&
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
  surveyLatitude,
  surveyLongitude,
  surveyLabel = 'GPS Survei',
  areaBoundary,
  height = 360
}: SurveyLocationMapProps) {
  const mapRef = useRef<MapRef>(null)
  const [ready, setReady] = useState(false)
  const [basemap, setBasemap] = useState<'satellite' | 'streets'>('satellite')
  const [error, setError] = useState<string | null>(null)
  const validTree = isValidCoord(latitude, longitude)
  const validSurvey = isValidCoord(surveyLatitude, surveyLongitude)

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
    if (!ready || !mapRef.current) return
    if (validTree && validSurvey) {
      const minLng = Math.min(longitude!, surveyLongitude!)
      const maxLng = Math.max(longitude!, surveyLongitude!)
      const minLat = Math.min(latitude!, surveyLatitude!)
      const maxLat = Math.max(latitude!, surveyLatitude!)
      const farApart = maxLng - minLng > 0.002 || maxLat - minLat > 0.002
      if (farApart) {
        mapRef.current.fitBounds(
          [
            [minLng, minLat],
            [maxLng, maxLat]
          ],
          { padding: 70, maxZoom: 17, duration: 0 }
        )
      } else {
        mapRef.current.flyTo({
          center: [(longitude! + surveyLongitude!) / 2, (latitude! + surveyLatitude!) / 2],
          zoom: 18,
          duration: 0
        })
      }
      return
    }
    if (validTree) {
      mapRef.current.flyTo({ center: [longitude!, latitude!], zoom: 17, duration: 0 })
    } else if (validSurvey) {
      mapRef.current.flyTo({ center: [surveyLongitude!, surveyLatitude!], zoom: 17, duration: 0 })
    }
  }, [ready, validTree, validSurvey, latitude, longitude, surveyLatitude, surveyLongitude])

  if (!validTree && !validSurvey) {
    return (
      <Alert severity='warning'>
        Koordinat pohon dan GPS survei belum tersedia. Titik lokasi akan tampil setelah data koordinat tersedia.
      </Alert>
    )
  }

  const initialLongitude = validTree ? longitude! : surveyLongitude!
  const initialLatitude = validTree ? latitude! : surveyLatitude!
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
        <Stack direction='row' spacing={1} flexWrap='wrap' useFlexGap>
          {validTree && (
            <Chip
              size='small'
              variant='outlined'
              label={`Titik Pohon: ${latitude!.toFixed(6)}, ${longitude!.toFixed(6)}`}
              sx={{ borderColor: '#176B4D', color: '#176B4D' }}
            />
          )}
          {validSurvey && (
            <Chip
              size='small'
              variant='outlined'
              label={`${surveyLabel}: ${surveyLatitude!.toFixed(6)}, ${surveyLongitude!.toFixed(6)}`}
              sx={{ borderColor: '#2563EB', color: '#2563EB' }}
            />
          )}
        </Stack>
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
          initialViewState={{ longitude: initialLongitude, latitude: initialLatitude, zoom: 16 }}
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
          {validTree && (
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
          )}
          {validSurvey && (
            <Marker latitude={surveyLatitude!} longitude={surveyLongitude!} anchor='center'>
              <Box sx={{ position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Box
                  sx={{
                    width: 36,
                    height: 36,
                    borderRadius: '50%',
                    bgcolor: 'rgba(37, 99, 235, 0.22)',
                    position: 'absolute'
                  }}
                />
                <Box
                  title={surveyLabel}
                  sx={{
                    width: 18,
                    height: 18,
                    borderRadius: '50%',
                    bgcolor: '#2563EB',
                    border: '3px solid #ffffff',
                    boxShadow: '0 0 0 2px rgba(0,0,0,0.35)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}
                >
                  <Box sx={{ width: 6, height: 6, borderRadius: '50%', bgcolor: '#ffffff' }} />
                </Box>
              </Box>
            </Marker>
          )}
        </Map>
        <Box
          sx={{
            position: 'absolute',
            left: 12,
            bottom: 12,
            px: 1.5,
            py: 0.75,
            borderRadius: 1.5,
            bgcolor: 'rgba(255,255,255,0.92)',
            boxShadow: 1,
            display: 'flex',
            flexDirection: 'column',
            gap: 0.5
          }}
        >
          {validTree && (
            <Stack direction='row' spacing={0.75} alignItems='center'>
              <Box sx={{ width: 10, height: 10, borderRadius: '50%', bgcolor: '#176B4D' }} />
              <Typography variant='caption' sx={{ fontWeight: 700, color: '#176B4D' }}>
                {label || 'Titik pohon'}
              </Typography>
            </Stack>
          )}
          {validSurvey && (
            <Stack direction='row' spacing={0.75} alignItems='center'>
              <Box sx={{ width: 10, height: 10, borderRadius: '50%', bgcolor: '#2563EB' }} />
              <Typography variant='caption' sx={{ fontWeight: 700, color: '#2563EB' }}>
                {surveyLabel}
              </Typography>
            </Stack>
          )}
        </Box>
      </Box>
      <Typography variant='caption' color='text.secondary'>
        Hijau = titik master pohon, biru = titik GPS surveyor dari bukti foto. Koordinat WGS84 (lintang, bujur).
      </Typography>
    </Stack>
  )
}
