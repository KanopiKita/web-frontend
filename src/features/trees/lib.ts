import booleanPointInPolygon from '@turf/boolean-point-in-polygon'
import type { TreeArea, TreeRecord } from './types'

export function speciesColor(speciesId: string): string {
  // Stable pseudo-random hues keep a species consistent across both maps and reloads.
  let hash = 2166136261
  for (const character of speciesId) hash = Math.imul(hash ^ character.charCodeAt(0), 16777619)
  return `hsl(${(hash >>> 0) % 360}, 85%, 65%)`
}

export const healthLabels: Record<string, string> = {
  HEALTHY: 'Sehat',
  ATTENTION: 'Butuh Perhatian',
  UNHEALTHY: 'Tidak Sehat',
  CRITICAL: 'Kritis',
  UNASSESSED: 'Belum Dinilai'
}
export const adoptionLabels: Record<string, string> = {
  UNAVAILABLE: 'Belum Tersedia',
  ELIGIBLE: 'Siap Adopsi',
  RESERVED: 'Dipesan',
  ADOPTED: 'Diadopsi',
  SUSPENDED: 'Ditangguhkan'
}
export interface TreeListFilters {
  search: string
  areaId: string
  speciesId: string
  healthStatus: string
  status: string
}

export function filterTrees(trees: TreeRecord[], filters: TreeListFilters): TreeRecord[] {
  const term = filters.search.trim().toLowerCase()

  return trees.filter(tree => {
    if (term) {
      const haystack =
        `${tree.treeCode} ${tree.species.localName} ${tree.species.scientificName} ${tree.area.name}`.toLowerCase()

      if (!haystack.includes(term)) return false
    }

    if (filters.areaId !== 'ALL' && tree.area.id !== filters.areaId && tree.areaId !== filters.areaId) {
      return false
    }

    if (
      filters.speciesId !== 'ALL' &&
      tree.species.id !== filters.speciesId &&
      tree.speciesId !== filters.speciesId
    ) {
      return false
    }

    if (filters.healthStatus !== 'ALL' && tree.healthStatus !== filters.healthStatus) {
      return false
    }

    if (
      filters.status !== 'ALL' &&
      tree.adoptionStatus !== filters.status &&
      tree.verificationStatus !== filters.status
    ) {
      return false
    }

    return true
  })
}

export function formatPrice(price: number | null) {
  return price === null
    ? 'Mengikuti harga paket'
    : new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(price)
}
export function insideArea(area: TreeArea | null, latitude: number, longitude: number) {
  return Boolean(area?.boundaries_geojson && booleanPointInPolygon([longitude, latitude], area.boundaries_geojson))
}
export function geometryBounds(area: TreeArea | null): [[number, number], [number, number]] | null {
  const geometry = area?.boundaries_geojson
  if (!geometry) return null
  const points = geometry.type === 'Polygon' ? geometry.coordinates.flat() : geometry.coordinates.flat(2)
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
export function validateTreeImage(file: File) {
  if (!['image/jpeg', 'image/png'].includes(file.type)) throw new Error('Foto harus JPG atau PNG.')
  if (!file.size || file.size > 5 * 1024 * 1024) throw new Error('Ukuran foto maksimal 5 MB.')
}
export function csvTrees(trees: TreeRecord[]) {
  const escape = (value: unknown) => `"${String(value ?? '').replace(/"/g, '""')}"`
  return (
    '\uFEFF' +
    [
      ['Kode', 'Spesies', 'Kawasan', 'Latitude', 'Longitude', 'Harga Adopsi', 'Kesehatan', 'Status Adopsi'],
      ...trees.map(tree => [
        tree.treeCode,
        tree.species.localName,
        tree.area.name,
        tree.latitude,
        tree.longitude,
        tree.adoption_price,
        tree.healthStatus,
        tree.adoptionStatus
      ])
    ]
      .map(row => row.map(escape).join(','))
      .join('\n')
  )
}
