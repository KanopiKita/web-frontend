'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import Map, { Source, Layer, NavigationControl, ScaleControl, FullscreenControl, Popup } from 'react-map-gl/maplibre'
import booleanPointInPolygon from '@turf/boolean-point-in-polygon'
import { speciesColor } from '@/features/trees'
import type { MapRef } from 'react-map-gl/maplibre'
import type { IControl, StyleSpecification } from 'maplibre-gl'
import MapboxDraw from '@mapbox/mapbox-gl-draw'
import type { FeatureCollection, Polygon } from 'geojson'
import { Alert, Box, Button, Chip, IconButton, Menu, MenuItem, Paper, Stack, ToggleButton, ToggleButtonGroup, Typography } from '@mui/material'
import { useTheme } from '@mui/material/styles'
import { areaHectares, boundaryBounds, formatHectares, fromFeatures, toFeatures, zoneColor } from '../lib'
import type { AreaMapProps, BoundaryCollection, DrawingPolygonState } from '../types'
import 'maplibre-gl/dist/maplibre-gl.css'
import '@mapbox/mapbox-gl-draw/dist/mapbox-gl-draw.css'

// Draw uses Mapbox CSS class names by default, while this editor runs MapLibre.
Object.assign(MapboxDraw.constants.classes, {
  CANVAS: 'maplibregl-canvas',
  CONTROL_BASE: 'maplibregl-ctrl',
  CONTROL_PREFIX: 'maplibregl-ctrl-',
  CONTROL_GROUP: 'maplibregl-ctrl-group',
  ATTRIBUTION: 'maplibregl-ctrl-attrib'
})

export default function AreaBoundaryMap(props: AreaMapProps) {
  const { areas, selectedId, editing, disabled, draft, onChange, onSelect, onError, onSave, onCancel, onImport } = props
  const theme = useTheme()
  const boundaryColor = theme.palette.info.light
  const activeColor = theme.palette.warning.light
  const haloColor = theme.palette.common.black
  const vertexColor = theme.palette.common.white
  const mapRef = useRef<MapRef>(null)
  const drawRef = useRef<MapboxDraw | null>(null)
  const latest = useRef(props)
  latest.current = props
  const [ready, setReady] = useState(false)
  const [basemap, setBasemap] = useState<'satellite' | 'streets'>('satellite')
  const [drawing, setDrawing] = useState(false)
  const [popupTreeId, setPopupTreeId] = useState<string | null>(null)
  const [hoverTree, setHoverTree] = useState<{ treeId: string; x: number; y: number } | null>(null)

  useEffect(() => {
    if (editing || props.subAreaDrawing || props.placingTree) setHoverTree(null)
  }, [editing, props.subAreaDrawing, props.placingTree])
  const [menuAnchor, setMenuAnchor] = useState<HTMLElement | null>(null)
  const popupTree = props.trees.find(tree => tree.id === popupTreeId)
  const hoverTreeData = props.trees.find(tree => tree.id === hoverTree?.treeId)
  const treePoints = useMemo(
    () => ({
      type: 'FeatureCollection' as const,
      features: props.trees
        .filter(
          tree => tree.latitude !== null && tree.longitude !== null && (!selectedId || tree.areaId === selectedId)
        )
        .map(tree => ({
          type: 'Feature' as const,
          properties: { id: tree.id, kind: 'tree', color: speciesColor(tree.speciesId) },
          geometry: { type: 'Point' as const, coordinates: [tree.longitude!, tree.latitude!] }
        }))
    }),
    [props.trees, selectedId]
  )

  const zoneFeatures = useMemo(() => {
    const zones = (props.zones ?? []).filter(zone => zone.geojson_polygon)
    return {
      type: 'FeatureCollection' as const,
      features: zones.map((zone, index) => ({
        type: 'Feature' as const,
        properties: {
          id: zone.id,
          name: zone.name,
          color: zoneColor(index)
        },
        geometry: zone.geojson_polygon!
      }))
    }
  }, [props.zones])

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

  const collection = useMemo(
    () => ({
      type: 'FeatureCollection' as const,
      features: areas
        .filter(area => area.boundaries_geojson && !(editing && area.id === selectedId))
        .map(area => ({
          type: 'Feature' as const,
          properties: { id: area.id, selected: area.id === selectedId },
          geometry: area.boundaries_geojson!
        }))
    }),
    [areas, selectedId, editing]
  )

  const selected = areas.find(area => area.id === selectedId)
  const selectedGeometry = selected?.boundaries_geojson
  // Saat area terkunci (mode lihat, bukan edit/import SHP), batasi zoom-out & pan
  // agar peta tetap berada di sekitar polygon area dan polygon tidak terpotong.
  useEffect(() => {
    if (!ready || !mapRef.current) return
    const map = mapRef.current.getMap()
    const bounds =
      editing || props.subAreaDrawing || props.focusGeometry
        ? null
        : boundaryBounds(selectedGeometry ?? null)

    if (!bounds) {
      map.setMaxBounds(null)
      map.setMinZoom(0)
      return
    }

    const [[minLng, minLat], [maxLng, maxLat]] = bounds
    const lngPad = Math.max((maxLng - minLng) * 0.45, 0.002)
    const latPad = Math.max((maxLat - minLat) * 0.45, 0.002)
    const expandedBounds: [[number, number], [number, number]] = [
      [minLng - lngPad, minLat - latPad],
      [maxLng + lngPad, maxLat + latPad]
    ]

    let frame = 0
    const applyLock = () => {
      map.resize()
      map.setMaxBounds(null)
      map.setMinZoom(0)
      map.fitBounds(bounds, { padding: 64, maxZoom: 17, duration: 0 })
      frame = requestAnimationFrame(() => {
        map.setMaxBounds(expandedBounds)
        map.setMinZoom(Math.max(0, map.getZoom() - 0.05))
      })
    }

    applyLock()
    map.on('resize', applyLock)

    return () => {
      cancelAnimationFrame(frame)
      map.off('resize', applyLock)
      map.setMaxBounds(null)
      map.setMinZoom(0)
    }
  }, [ready, editing, selectedGeometry, props.subAreaDrawing, props.focusGeometry])

  useEffect(() => {
    if (!ready || !props.focusGeometry || !mapRef.current) return
    const bounds = boundaryBounds(props.focusGeometry)
    if (bounds) mapRef.current.fitBounds(bounds, { padding: 64, maxZoom: 18, duration: 500 })
  }, [ready, props.focusGeometry])

  useEffect(() => {
    if (!ready || !editing || !mapRef.current) return
    const map = mapRef.current.getMap()
    const draw = new MapboxDraw({
      displayControlsDefault: false,
      controls: {},
      keybindings: true,
      styles: [
        {
          id: 'boundary-draw-fill',
          type: 'fill',
          filter: ['==', '$type', 'Polygon'],
          paint: {
            'fill-color': ['case', ['==', ['get', 'active'], 'true'], activeColor, boundaryColor],
            'fill-opacity': 0.28
          }
        },
        {
          id: 'boundary-draw-halo',
          type: 'line',
          filter: ['any', ['==', '$type', 'Polygon'], ['==', '$type', 'LineString']],
          layout: { 'line-cap': 'round', 'line-join': 'round' },
          paint: { 'line-color': haloColor, 'line-width': 3, 'line-opacity': 0.6 }
        },
        {
          id: 'boundary-draw-outline',
          type: 'line',
          filter: ['any', ['==', '$type', 'Polygon'], ['==', '$type', 'LineString']],
          layout: { 'line-cap': 'round', 'line-join': 'round' },
          paint: {
            'line-color': ['case', ['==', ['get', 'active'], 'true'], activeColor, boundaryColor],
            'line-width': 1.5
          }
        },
        {
          id: 'boundary-draw-vertex-halo',
          type: 'circle',
          filter: ['==', '$type', 'Point'],
          paint: {
            'circle-radius': 8,
            'circle-color': haloColor,
            'circle-stroke-color': vertexColor,
            'circle-stroke-width': 2
          }
        },
        {
          id: 'boundary-draw-vertex',
          type: 'circle',
          filter: ['==', '$type', 'Point'],
          paint: {
            'circle-radius': ['case', ['==', ['get', 'meta'], 'midpoint'], 3, 5],
            'circle-color': ['case', ['==', ['get', 'meta'], 'midpoint'], vertexColor, activeColor]
          }
        }
      ],
      modes: {
        ...MapboxDraw.modes,
        draw_polygon: {
          ...MapboxDraw.modes.draw_polygon,
          onTrash(state: DrawingPolygonState) {
            if (state.currentVertexPosition > 0) {
              state.polygon.removeCoordinate(`0.${state.currentVertexPosition - 1}`)
              state.currentVertexPosition--
            } else {
              this.deleteFeature(String(state.polygon.id), { silent: true })
              this.changeMode('simple_select')
            }
          }
        }
      }
    })
    drawRef.current = draw
    map.addControl(draw as unknown as IControl, 'top-left')
    draw.set(toFeatures(latest.current.draft))
    const sync = () => {
      const features = draw
        .getAll()
        .features.filter(
          (feature): feature is FeatureCollection<Polygon>['features'][number] => feature.geometry.type === 'Polygon'
        )
      const geometry = fromFeatures({ type: 'FeatureCollection', features })
      onChange(
        geometry
          ? {
              type: 'MultiPolygon',
              coordinates: geometry.type === 'Polygon' ? [geometry.coordinates] : geometry.coordinates
            }
          : null
      )
    }
    const mode = () => {
      const active = draw.getMode() === 'draw_polygon'
      setDrawing(active)
      latest.current.onDrawingChange(active)
    }
    map.on('draw.create', sync)
    map.on('draw.update', sync)
    map.on('draw.delete', sync)
    map.on('draw.modechange', mode)
    return () => {
      map.off('draw.create', sync)
      map.off('draw.update', sync)
      map.off('draw.delete', sync)
      map.off('draw.modechange', mode)
      map.removeControl(draw as unknown as IControl)
      drawRef.current = null
      setDrawing(false)
      latest.current.onDrawingChange(false)
    }
  }, [editing, ready, onChange, boundaryColor, activeColor, haloColor, vertexColor])

  useEffect(() => {
    const draw = drawRef.current
    if (!draw || drawing) return
    const current = fromFeatures(draw.getAll() as BoundaryCollection)
    if (JSON.stringify(current) !== JSON.stringify(draft)) {
      draw.set(toFeatures(draft))
      const bounds = boundaryBounds(draft)
      if (bounds) mapRef.current?.fitBounds(bounds, { padding: 65, maxZoom: 17 })
    }
  }, [draft, drawing, editing, ready])

  // Mode menggambar polygon sub-area baru.
  useEffect(() => {
    if (!ready || !props.subAreaDrawing || !mapRef.current) return
    const map = mapRef.current.getMap()
    const draw = new MapboxDraw({
      displayControlsDefault: false,
      controls: { trash: false },
      keybindings: true,
      styles: [
        {
          id: 'subarea-draw-fill',
          type: 'fill',
          filter: ['==', '$type', 'Polygon'],
          paint: { 'fill-color': '#00E5FF', 'fill-opacity': 0.35 }
        },
        {
          id: 'subarea-draw-halo',
          type: 'line',
          filter: ['any', ['==', '$type', 'Polygon'], ['==', '$type', 'LineString']],
          layout: { 'line-cap': 'round', 'line-join': 'round' },
          paint: { 'line-color': '#000000', 'line-width': 6, 'line-opacity': 0.65 }
        },
        {
          id: 'subarea-draw-outline',
          type: 'line',
          filter: ['any', ['==', '$type', 'Polygon'], ['==', '$type', 'LineString']],
          layout: { 'line-cap': 'round', 'line-join': 'round' },
          paint: { 'line-color': '#00E5FF', 'line-width': 3 }
        },
        {
          id: 'subarea-draw-vertex-halo',
          type: 'circle',
          filter: ['==', '$type', 'Point'],
          paint: {
            'circle-radius': 9,
            'circle-color': '#000000',
            'circle-stroke-color': '#FFFFFF',
            'circle-stroke-width': 2
          }
        },
        {
          id: 'subarea-draw-vertex',
          type: 'circle',
          filter: ['==', '$type', 'Point'],
          paint: {
            'circle-radius': 6,
            'circle-color': '#00E5FF',
            'circle-stroke-color': '#FFFFFF',
            'circle-stroke-width': 2
          }
        }
      ]
    })
    map.addControl(draw as unknown as IControl, 'top-left')
    if (latest.current.subAreaDraft) {
      draw.set(toFeatures(latest.current.subAreaDraft))
    } else {
      draw.changeMode('draw_polygon')
    }
    const sync = () => {
      const features = draw
        .getAll()
        .features.filter(
          (feature): feature is FeatureCollection<Polygon>['features'][number] =>
            feature.geometry.type === 'Polygon'
        )
      const geometry = fromFeatures({ type: 'FeatureCollection', features })
      const singlePolygon = geometry
        ? geometry.type === 'Polygon'
          ? geometry
          : geometry.coordinates.length === 1
            ? ({ type: 'Polygon' as const, coordinates: geometry.coordinates[0] } as Polygon)
            : geometry
        : null
      latest.current.onSubAreaChange?.(singlePolygon as any)
    }
    map.on('draw.create', sync)
    map.on('draw.update', sync)
    map.on('draw.delete', sync)
    return () => {
      map.off('draw.create', sync)
      map.off('draw.update', sync)
      map.off('draw.delete', sync)
      map.removeControl(draw as unknown as IControl)
    }
  }, [ready, props.subAreaDrawing])

  useEffect(() => {
    if (!drawRef.current) return
    const map = mapRef.current?.getMap()
    // Disable keyboard edits as well as pointer edits while a save is in flight.
    if (disabled) map?.getContainer().setAttribute('inert', '')
    else map?.getContainer().removeAttribute('inert')
    return () => map?.getContainer().removeAttribute('inert')
  }, [disabled])

  const trash = () => {
    const draw = drawRef.current
    if (!draw) return
    if (!drawing && !draw.getSelectedIds().length) {
      onError('Pilih polygon atau titik yang ingin dihapus terlebih dahulu.')
      return
    }
    draw.trash()
    if (!drawing) {
      const geometry = fromFeatures(draw.getAll() as BoundaryCollection)
      onChange(
        geometry
          ? {
              type: 'MultiPolygon',
              coordinates: geometry.type === 'Polygon' ? [geometry.coordinates] : geometry.coordinates
            }
          : null
      )
    }
  }

  return (
    <Box
      id='area-map-editor'
      sx={{
        display: 'flex',
        flexDirection: 'column',
        width: '100%',
        '&:fullscreen': { bgcolor: 'background.paper', overflow: 'auto' }
      }}
    >
      <Stack
        direction='row'
        flexWrap='wrap'
        gap={1}
        sx={{ p: 2, bgcolor: 'background.paper', borderBottom: 1, borderColor: 'divider' }}
      >
        <ToggleButtonGroup
          size='small'
          exclusive
          value={basemap}
          disabled={editing}
          onChange={(_, value: 'satellite' | 'streets' | null) => value && setBasemap(value)}
          aria-label='Jenis peta'
        >
          <ToggleButton value='satellite'>Satelit</ToggleButton>
          <ToggleButton value='streets'>Peta Jalan</ToggleButton>
        </ToggleButtonGroup>
        {editing && (
          <>
            <Button
              size='small'
              variant={drawing ? 'contained' : 'outlined'}
              disabled={!ready || disabled}
              onClick={() => {
                drawRef.current?.changeMode('draw_polygon')
                setDrawing(true)
                latest.current.onDrawingChange(true)
              }}
            >
              Gambar Polygon
            </Button>
            <Button
              size='small'
              disabled={disabled}
              onClick={() => {
                drawRef.current?.changeMode('simple_select')
                setDrawing(false)
                latest.current.onDrawingChange(false)
              }}
            >
              Pilih / Edit Titik
            </Button>
            <Button size='small' disabled={disabled || !ready} color='error' onClick={trash}>
              {drawing ? 'Batalkan Titik' : 'Hapus Pilihan'}
            </Button>
            <Button size='small' disabled={disabled || drawing} onClick={onImport}>
              Import SHP / GeoJSON
            </Button>
          </>
        )}
        <Stack direction='row' spacing={1} alignItems='center' sx={{ ml: 'auto' }}>
          <Chip size='small' label={`${treePoints.features.length} titik pohon`} variant='outlined' />
          {editing || props.subAreaDrawing ? (
            <>
              <Button
                size='small'
                variant='outlined'
                disabled={props.subAreaDrawing ? props.subAreaSaving : disabled}
                onClick={props.subAreaDrawing ? props.onCancelSubArea : onCancel}
              >
                Batal
              </Button>
              <Button
                size='small'
                variant='contained'
                disabled={
                  props.subAreaDrawing
                    ? Boolean(props.subAreaSaving) || !props.subAreaDraft
                    : disabled || drawing
                }
                onClick={props.subAreaDrawing ? props.onSaveSubArea : onSave}
                sx={{ bgcolor: '#176B4D', '&:hover': { bgcolor: '#104D39' } }}
              >
                Simpan
              </Button>
            </>
          ) : (
            <>
              <IconButton
                size='small'
                aria-label='Menu aksi peta kawasan'
                onClick={event => setMenuAnchor(event.currentTarget)}
                sx={{ border: '1px solid', borderColor: 'divider', borderRadius: '8px' }}
              >
                <i className='ri-more-2-fill' />
              </IconButton>
              <Menu anchorEl={menuAnchor} open={Boolean(menuAnchor)} onClose={() => setMenuAnchor(null)}>
                <MenuItem
                  disabled={!props.onStartAreaEdit}
                  onClick={() => {
                    setMenuAnchor(null)
                    props.onStartAreaEdit?.()
                  }}
                >
                  {selectedGeometry ? 'Edit Shape Kawasan' : 'Atur Kawasan Utama'}
                </MenuItem>
                <MenuItem
                  onClick={() => {
                    setMenuAnchor(null)
                    const geometry = editing ? draft : selectedGeometry
                    const all = geometry ?? {
                      type: 'MultiPolygon' as const,
                      coordinates: areas.flatMap(area =>
                        area.boundaries_geojson
                          ? toFeatures(area.boundaries_geojson).features.map(feature => feature.geometry.coordinates)
                          : []
                      )
                    }
                    const bounds = boundaryBounds(geometry ?? (all.coordinates.length ? all : null))
                    if (bounds) mapRef.current?.fitBounds(bounds, { padding: 64, maxZoom: 17 })
                  }}
                >
                  Fokus Area
                </MenuItem>
                <MenuItem
                  disabled={!props.onCreateSubArea}
                  onClick={() => {
                    setMenuAnchor(null)
                    props.onCreateSubArea?.()
                  }}
                >
                  Buat Sub Area
                </MenuItem>
                {props.canRegisterTree && (
                  <MenuItem
                    disabled={disabled || !selectedGeometry}
                    onClick={() => {
                      setMenuAnchor(null)
                      if (props.placingTree) props.onCancelTree()
                      else props.onRegisterTree()
                    }}
                  >
                    {props.placingTree ? 'Batal Pilih Titik Pohon' : 'Daftarkan Pohon'}
                  </MenuItem>
                )}
              </Menu>
            </>
          )}
        </Stack>
      </Stack>
      {props.placingTree && (
        <Alert severity='info' sx={{ borderRadius: 0 }}>
          Klik di dalam batas {selected?.name} untuk menempatkan pohon yang sudah ada, lalu lengkapi spesies, foto, dan
          harga adopsi.
        </Alert>
      )}
      {editing && (
        <Alert severity='info' sx={{ borderRadius: 0 }}>
          {drawing
            ? 'Klik peta untuk menambah titik. Klik titik awal atau tekan Enter untuk menutup polygon. Escape membatalkan gambar.'
            : 'Klik polygon untuk memilih, klik lagi untuk mengedit titik. Geser titik; klik titik tengah untuk menambah titik. Delete menghapus pilihan.'}
        </Alert>
      )}
      {props.subAreaDrawing && props.subAreaError && (
        <Alert severity='error' sx={{ borderRadius: 0 }}>
          {props.subAreaError}
        </Alert>
      )}
      <Box sx={{ position: 'relative', width: '100%', aspectRatio: '4 / 3', minHeight: 0 }}>
        <Map
          ref={mapRef}
          initialViewState={{ longitude: 118, latitude: -2, zoom: 4 }}
          mapStyle={mapStyle}
          onLoad={() => setReady(true)}
          cursor={props.placingTree || props.subAreaDrawing ? 'crosshair' : undefined}
          interactiveLayerIds={editing || props.subAreaDrawing ? [] : ['tree-point-hit', 'area-fill']}
          onClick={event => {
            if (disabled || props.subAreaDrawing) return
            if (props.placingTree) {
              const { lat, lng } = event.lngLat
              if (!selectedGeometry || !booleanPointInPolygon([lng, lat], selectedGeometry)) {
                onError('Titik pohon harus berada di dalam batas kawasan yang dipilih.')
                return
              }
              props.onPickTree(lat, lng)
              return
            }
            const id: unknown = event.features?.[0]?.properties?.id
            if (!editing && event.features?.[0]?.properties?.kind === 'tree' && typeof id === 'string') {
              setPopupTreeId(id)
              return
            }
            if (!editing && typeof id === 'string') onSelect(id)
          }}
          onMouseMove={event => {
            if (disabled || editing || props.subAreaDrawing || props.placingTree) {
              setHoverTree(null)
              return
            }
            const feature = event.features?.find(item => item.properties?.kind === 'tree')
            const id = feature?.properties?.id
            if (typeof id === 'string') {
              setHoverTree({ treeId: id, x: event.point.x, y: event.point.y })
            } else {
              setHoverTree(null)
            }
          }}
          onMouseLeave={() => setHoverTree(null)}
          style={{ width: '100%', height: '100%' }}
        >
          <NavigationControl position='top-right' />
          <FullscreenControl containerId='area-map-editor' position='top-right' />
          <ScaleControl />
          <Source id='areas' type='geojson' data={collection}>
            <Layer
              id='area-fill'
              type='fill'
              paint={{
                'fill-color': ['case', ['get', 'selected'], '#FFFFFF', boundaryColor],
                'fill-opacity': ['case', ['get', 'selected'], 0.12, 0.08]
              }}
            />
            <Layer
              id='area-outline-halo'
              type='line'
              layout={{ 'line-cap': 'round', 'line-join': 'round' }}
              paint={{
                'line-color': haloColor,
                'line-width': ['case', ['get', 'selected'], 3, 2],
                'line-opacity': 0.55
              }}
            />
            <Layer
              id='area-outline'
              type='line'
              layout={{ 'line-cap': 'round', 'line-join': 'round' }}
              paint={{
                'line-color': ['case', ['get', 'selected'], '#FFFFFF', boundaryColor],
                'line-width': ['case', ['get', 'selected'], 1.8, 1.2],
                'line-opacity': ['case', ['get', 'selected'], 0.9, 0.8]
              }}
            />
          </Source>
          <Source id='area-zones' type='geojson' data={zoneFeatures}>
            <Layer
              id='area-zone-fill'
              type='fill'
              paint={{ 'fill-color': ['get', 'color'], 'fill-opacity': 0.25 }}
            />
            <Layer
              id='area-zone-outline'
              type='line'
              paint={{ 'line-color': ['get', 'color'], 'line-width': 2 }}
            />
          </Source>
          <Source id='tree-points' type='geojson' data={treePoints}>
            <Layer
              id='tree-point-halo'
              type='circle'
              paint={{
                'circle-radius': 5,
                'circle-color': theme.palette.common.black,
                'circle-opacity': props.subAreaDrawing ? 0.25 : 0.85
              }}
            />
            <Layer
              id='tree-point'
              type='circle'
              paint={{
                'circle-radius': 3,
                'circle-color': ['get', 'color'],
                'circle-stroke-color': theme.palette.common.white,
                'circle-stroke-width': 1,
                'circle-opacity': props.subAreaDrawing ? 0.3 : 1
              }}
            />
            <Layer
              id='tree-point-hit'
              type='circle'
              paint={{ 'circle-radius': 9, 'circle-opacity': 0, 'circle-color': theme.palette.common.white }}
            />
          </Source>
          {popupTree &&
            popupTree.latitude !== null &&
            popupTree.longitude !== null &&
            !editing &&
            !props.subAreaDrawing &&
            !props.placingTree && (
              <Popup
                latitude={popupTree.latitude}
                longitude={popupTree.longitude}
                onClose={() => setPopupTreeId(null)}
                closeOnClick={false}
                maxWidth='260px'
              >
                <Stack spacing={1} sx={{ p: 1, bgcolor: 'background.paper', color: 'text.primary' }}>
                  {popupTree.photo_url && (
                    <Box
                      component='img'
                      src={popupTree.photo_url}
                      alt={popupTree.species.localName}
                      sx={{ width: '100%', height: 120, objectFit: 'cover', borderRadius: 1 }}
                    />
                  )}
                  <Typography variant='subtitle2'>{popupTree.species.localName}</Typography>
                  <Typography variant='caption' sx={{ overflowWrap: 'anywhere' }}>
                    {popupTree.treeCode}
                  </Typography>
                  <Typography variant='body2'>
                    {popupTree.adoption_price === null
                      ? 'Harga mengikuti paket'
                      : new Intl.NumberFormat('id-ID', {
                          style: 'currency',
                          currency: 'IDR',
                          maximumFractionDigits: 0
                        }).format(popupTree.adoption_price)}
                  </Typography>
                  <Typography variant='caption'>
                    {popupTree.verificationStatus === 'VERIFIED' ? 'Terverifikasi' : 'Menunggu review'}
                  </Typography>
                  {props.canRegisterTree && (
                    <Button
                      size='small'
                      disabled={disabled || ['RESERVED', 'ADOPTED'].includes(popupTree.adoptionStatus)}
                      onClick={() => {
                        props.onEditTree(popupTree.id)
                        setPopupTreeId(null)
                      }}
                    >
                      Edit Pohon
                    </Button>
                  )}
                </Stack>
              </Popup>
            )}
        </Map>
        {hoverTree && hoverTreeData && !editing && !props.subAreaDrawing && !props.placingTree && (
          <Paper
            elevation={6}
            sx={{
              position: 'absolute',
              left: Math.min(hoverTree.x + 14, 9999),
              top: hoverTree.y + 14,
              zIndex: 5,
              pointerEvents: 'none',
              px: 1.5,
              py: 1.25,
              maxWidth: 260,
              borderRadius: 1.5,
              border: '1px solid',
              borderColor: 'divider'
            }}
          >
            <Typography variant='subtitle2' sx={{ fontWeight: 700, lineHeight: 1.3 }}>
              {hoverTreeData.species.localName}
            </Typography>
            <Typography variant='caption' color='text.secondary' display='block' sx={{ fontStyle: 'italic' }}>
              {hoverTreeData.species.scientificName}
            </Typography>
            <Typography variant='caption' color='text.secondary' display='block' sx={{ mt: 0.5 }}>
              Kode: {hoverTreeData.treeCode}
            </Typography>
            <Typography variant='caption' color='text.secondary' display='block'>
              Tinggi: {hoverTreeData.height_m != null ? `${hoverTreeData.height_m} m` : '—'}
              {hoverTreeData.dbh_cm != null ? ` • Diameter: ${hoverTreeData.dbh_cm} cm` : ''}
            </Typography>
          </Paper>
        )}
        {!ready && <Paper sx={{ position: 'absolute', top: 16, left: 16, p: 2 }}>Memuat peta…</Paper>}
      </Box>
      {editing && (
        <Stack
          direction='row'
          alignItems='center'
          flexWrap='wrap'
          gap={2}
          sx={{ p: 2, bgcolor: 'background.paper', borderTop: 1, borderColor: 'divider' }}
        >
          <Box sx={{ flex: 1 }}>
            <Typography variant='subtitle2'>{selected?.name}</Typography>
            <Typography variant='caption' color='text.secondary'>
              Luas perkiraan: {formatHectares(areaHectares(draft))}
            </Typography>
          </Box>
          <Chip size='small' label='Perubahan belum disimpan' color='warning' variant='outlined' />
        </Stack>
      )}
      {props.subAreaDrawing && (
        <Stack
          direction='row'
          alignItems='center'
          flexWrap='wrap'
          gap={2}
          sx={{ p: 2, bgcolor: 'background.paper', borderTop: 1, borderColor: 'divider' }}
        >
          <Box sx={{ flex: 1, minWidth: 200 }}>
            <Typography variant='subtitle2'>Menggambar Sub Area: {props.subAreaName || '-'}</Typography>
            <Typography variant='caption' color='text.secondary'>
              {props.subAreaDraft
                ? `Luas perkiraan: ${formatHectares(areaHectares(props.subAreaDraft))}`
                : 'Klik peta untuk menggambar polygon sub-area, lalu klik titik awal untuk menutup polygon.'}
            </Typography>
            {props.subAreaError && (
              <Typography variant='caption' color='error' display='block'>
                {props.subAreaError}
              </Typography>
            )}
          </Box>
        </Stack>
      )}
    </Box>
  )
}
