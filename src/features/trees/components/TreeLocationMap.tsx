'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import Map, { Layer, Marker, NavigationControl, Source } from 'react-map-gl/maplibre'
import type { MapRef } from 'react-map-gl/maplibre'
import type { StyleSpecification } from 'maplibre-gl'
import { Alert, Box, Chip, Stack, ToggleButton, ToggleButtonGroup } from '@mui/material'
import { useTheme } from '@mui/material/styles'
import { geometryBounds, insideArea, speciesColor } from '../lib'
import type { TreeLocationMapProps } from '../types'
import 'maplibre-gl/dist/maplibre-gl.css'

export default function TreeLocationMap({
  speciesId,
  area,
  latitude,
  longitude,
  trees,
  excludedId,
  disabled,
  onPick,
  points = [],
  onPickPoint
}: TreeLocationMapProps) {
  const ref = useRef<MapRef>(null)
  const theme = useTheme()
  const [ready, setReady] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [basemap, setBasemap] = useState<'satellite' | 'streets'>('satellite')
  const style = useMemo<StyleSpecification>(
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
      layers: [{ id: 'base', source: 'base', type: 'raster' }]
    }),
    [basemap]
  )
  useEffect(() => {
    if (!ready) return
    const bounds = geometryBounds(area)
    if (bounds) ref.current?.fitBounds(bounds, { padding: 45, maxZoom: 18, duration: 400 })
    setError(null)
  }, [ready, area])
  return (
    <Stack spacing={1}>
      <Stack direction='row' justifyContent='space-between' flexWrap='wrap' gap={1}>
        <ToggleButtonGroup
          size='small'
          exclusive
          value={basemap}
          onChange={(_, value: 'satellite' | 'streets' | null) => value && setBasemap(value)}
          aria-label='Peta lokasi pohon'
        >
          <ToggleButton value='satellite'>Satelit</ToggleButton>
          <ToggleButton value='streets'>Peta Jalan</ToggleButton>
        </ToggleButtonGroup>
        <Chip size='small' label='Klik di dalam batas untuk memilih titik' />
      </Stack>
      {!area?.boundaries_geojson && (
        <Alert severity='warning'>
          Pilih kawasan yang sudah memiliki batas polygon. Buat batas melalui Kawasan & WebGIS terlebih dahulu.
        </Alert>
      )}
      {error && (
        <Alert severity='warning' onClose={() => setError(null)}>
          {error}
        </Alert>
      )}
      <Box
        sx={{
          height: 390,
          borderRadius: 1,
          overflow: 'hidden',
          border: 1,
          borderColor: 'divider',
          pointerEvents: disabled ? 'none' : undefined
        }}
      >
        <Map
          ref={ref}
          initialViewState={{ longitude: 118, latitude: -2, zoom: 4 }}
          mapStyle={style}
          onLoad={() => setReady(true)}
          onError={() => setError('Peta dasar gagal dimuat. Periksa koneksi atau pilih Peta Jalan.')}
          cursor={disabled ? 'default' : 'crosshair'}
          onClick={event => {
            if (disabled) return
            const { lat, lng } = event.lngLat
            if (!insideArea(area, lat, lng)) {
              setError('Titik harus berada di dalam batas kawasan yang dipilih.')
              return
            }
            setError(null)
            if (onPickPoint) onPickPoint(lat, lng)
            else onPick(lat, lng)
          }}
        >
          <NavigationControl />
          {area?.boundaries_geojson && (
            <Source id='tree-area' type='geojson' data={area.boundaries_geojson}>
              <Layer
                id='tree-area-fill'
                type='fill'
                paint={{ 'fill-color': theme.palette.warning.light, 'fill-opacity': 0.12 }}
              />
              <Layer
                id='tree-area-halo'
                type='line'
                paint={{ 'line-color': theme.palette.common.black, 'line-width': 3 }}
              />
              <Layer
                id='tree-area-line'
                type='line'
                paint={{ 'line-color': theme.palette.warning.light, 'line-width': 1.5 }}
              />
            </Source>
          )}
          {trees
            .filter(
              tree =>
                tree.areaId === area?.id && tree.id !== excludedId && tree.latitude !== null && tree.longitude !== null
            )
            .map(tree => (
              <Marker key={tree.id} longitude={tree.longitude!} latitude={tree.latitude!}>
                <Box
                  title={`${tree.species.localName} · ${tree.treeCode}`}
                  sx={{
                    width: 7,
                    height: 7,
                    bgcolor: speciesColor(tree.speciesId),
                    border: '1px solid',
                    borderColor: 'common.white',
                    boxShadow: `0 0 0 1px ${theme.palette.common.black}`,
                    borderRadius: '50%'
                  }}
                />
              </Marker>
            ))}
          {points.map((point, index) => (
            <Marker key={`${point.latitude}:${point.longitude}:${index}`} latitude={point.latitude} longitude={point.longitude} anchor='center'>
              <Box
                title={`Titik ${index + 1}`}
                sx={{
                  width: 22,
                  height: 22,
                  borderRadius: '50%',
                  bgcolor: speciesId ? speciesColor(speciesId) : theme.palette.warning.light,
                  color: 'common.white',
                  border: '2px solid',
                  borderColor: 'common.white',
                  boxShadow: `0 0 0 1px ${theme.palette.common.black}`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: 11,
                  fontWeight: 700
                }}
              >
                {index + 1}
              </Box>
            </Marker>
          ))}
          {!points.length &&
            latitude !== null &&
            longitude !== null &&
            Number.isFinite(latitude) &&
            Number.isFinite(longitude) &&
            Math.abs(latitude) <= 90 &&
            Math.abs(longitude) <= 180 && (
              <Marker latitude={latitude} longitude={longitude} anchor='center'>
                <Box
                  title='Titik pohon yang dipilih'
                  sx={{
                    width: 9,
                    height: 9,
                    borderRadius: '50%',
                    bgcolor: speciesId ? speciesColor(speciesId) : 'common.white',
                    border: '2px solid',
                    borderColor: 'common.white',
                    boxShadow: `0 0 0 1px ${theme.palette.common.black}`
                  }}
                />
              </Marker>
            )}
        </Map>
      </Box>
    </Stack>
  )
}
