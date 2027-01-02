import turfArea from '@turf/area'
import type { Position } from 'geojson'
import { geometrySchema } from './schemas'
import type { AreaGeometry, BoundaryCollection, ImportLayer } from './types'

export const MAX_DOCUMENT_BYTES = 5 * 1024 * 1024
export const MAX_IMPORT_BYTES = 10 * 1024 * 1024
export const legalLabels: Record<string, string> = {
  pending: 'Belum diverifikasi',
  verified: 'Terverifikasi',
  rejected: 'Ditolak'
}

export function normalizeGeometry(value: unknown): AreaGeometry {
  const result = geometrySchema.safeParse(value)
  if (!result.success)
    throw new Error('Batas harus berupa Polygon/MultiPolygon tertutup dengan koordinat WGS84 [bujur, lintang].')
  const count = JSON.stringify(result.data).length
  if (count > 4 * 1024 * 1024) throw new Error('Batas terlalu kompleks. Sederhanakan titik sebelum mengimpor.')
  if (turfArea(result.data) <= 0) throw new Error('Luas polygon harus lebih dari nol.')
  return result.data
}

export function parseGeoJson(value: unknown): AreaGeometry {
  if (!value || typeof value !== 'object') throw new Error('Isi GeoJSON tidak valid.')
  if ('crs' in value && value.crs) throw new Error('Ekspor GeoJSON ke WGS84 tanpa CRS kustom terlebih dahulu.')
  if ('type' in value && value.type === 'FeatureCollection' && 'features' in value && Array.isArray(value.features)) {
    if (!value.features.length) throw new Error('File tidak berisi polygon.')
    const coordinates = value.features.flatMap(feature => {
      const geometry = parseGeoJson(feature)
      return geometry.type === 'Polygon' ? [geometry.coordinates] : geometry.coordinates
    })
    return normalizeGeometry({ type: 'MultiPolygon', coordinates })
  }
  if ('type' in value && value.type === 'Feature' && 'geometry' in value) return parseGeoJson(value.geometry)
  return normalizeGeometry(value)
}

export function toFeatures(geometry: AreaGeometry | null): BoundaryCollection {
  const polygons = geometry ? (geometry.type === 'Polygon' ? [geometry.coordinates] : geometry.coordinates) : []
  return {
    type: 'FeatureCollection',
    features: polygons.map((coordinates, index) => ({
      type: 'Feature',
      id: `boundary-${index}`,
      properties: {},
      geometry: { type: 'Polygon', coordinates }
    }))
  }
}

export function fromFeatures(collection: BoundaryCollection): AreaGeometry | null {
  return collection.features.length
    ? { type: 'MultiPolygon', coordinates: collection.features.map(feature => feature.geometry.coordinates) }
    : null
}

export function boundaryBounds(geometry: AreaGeometry | null): [[number, number], [number, number]] | null {
  if (!geometry) return null
  const points: Position[] = toFeatures(geometry).features.flatMap(feature => feature.geometry.coordinates.flat())
  return points.reduce<[[number, number], [number, number]]>(
    (bounds, point) => [
      [Math.min(bounds[0][0], point[0]), Math.min(bounds[0][1], point[1])],
      [Math.max(bounds[1][0], point[0]), Math.max(bounds[1][1], point[1])]
    ],
    [
      [180, 90],
      [-180, -90]
    ]
  )
}

export function areaHectares(geometry: AreaGeometry | null): number | null {
  return geometry ? turfArea(geometry) / 10000 : null
}
export function formatHectares(value: number | null): string {
  return value === null ? 'Batas belum dibuat' : `${value.toLocaleString('id-ID', { maximumFractionDigits: 2 })} ha`
}
export function combineLayers(layers: ImportLayer[]): AreaGeometry {
  return normalizeGeometry({ type: 'MultiPolygon', coordinates: layers.flatMap(layer => layer.geometry.coordinates) })
}
export function validateDocument(file: File) {
  if (!['application/pdf', 'image/jpeg', 'image/png'].includes(file.type))
    throw new Error('Dokumen harus PDF, JPG, atau PNG.')
  if (file.size > MAX_DOCUMENT_BYTES || file.size === 0) throw new Error('Ukuran dokumen harus 1 byte–5 MB.')
}

export function formatIdrInput(value: string | number | null | undefined): string {
  const digits = String(value ?? '').replace(/\D/g, '')
  if (!digits) return ''
  return new Intl.NumberFormat('id-ID').format(Number(digits))
}

export function parseIdrInput(value: string): number | null {
  const digits = value.replace(/\D/g, '')
  return digits ? Number(digits) : null
}

export const ZONE_COLORS = [
  '#2563EB',
  '#DC2626',
  '#059669',
  '#7C3AED',
  '#D97706',
  '#0891B2',
  '#DB2777',
  '#4D7C0F',
  '#9333EA',
  '#EA580C',
  '#0D9488',
  '#65A30D'
]

export function zoneColor(index: number): string {
  return ZONE_COLORS[index % ZONE_COLORS.length]
}
