import { apiClient } from '@/libs/api'
import type { ApiPaginated } from '@/libs/api'
import type {
  Area,
  AreaInput,
  AreaUpdate,
  Organization,
  AreaDocumentInput,
  ImportLayer,
  AreaSession,
  AreaOverview,
  AreaProfile,
  AreaContributions,
  AreaMonitoringSummary,
  AreaCarbonSummary,
  AreaCarbonStratum,
  AreaMeasurement,
  AreaZone,
  AreaZoneInput,
  AreaCatalogItem
} from './types'
import { MAX_IMPORT_BYTES, parseGeoJson, validateDocument } from './lib'

async function listAll<T>(path: string): Promise<T[]> {
  const items: T[] = []
  let page = 1
  while (true) {
    const response: ApiPaginated<T> = await apiClient.getPaginated<T>(path, { params: { page, limit: 100 } })
    items.push(...response.data)
    if (page >= response.meta.total_pages || response.data.length === 0) return items
    page++
  }
}
export const areasApi = {
  remove: (id: string) => apiClient.delete<{ id: string; deleted: boolean }>(`/admin/areas/${id}`),
  session: () => apiClient.get<AreaSession>('/me'),
  list: () => listAll<Area>('/admin/areas'),
  organizations: () => listAll<Organization>('/organizations'),
  create: (input: AreaInput) => apiClient.post<Area, AreaInput>('/admin/areas', input),
  update: ({ id, input }: AreaUpdate) => apiClient.patch<Area>(`/admin/areas/${id}`, input),
  publish: (id: string) => apiClient.post<Area>(`/admin/areas/${id}/publish`),
  document: (areaId: string, id: string) => apiClient.get<{ url: string }>(`/admin/areas/${areaId}/documents/${id}`),

  overview: (id: string) => apiClient.get<AreaOverview>(`/admin/areas/${id}/overview`),
  profile: (id: string) => apiClient.get<AreaProfile>(`/admin/areas/${id}/profile`),
  updateProfile: (id: string, input: Record<string, unknown>) =>
    apiClient.patch<AreaProfile, Record<string, unknown>>(`/admin/areas/${id}/profile`, input),
  contributions: (id: string) => apiClient.get<AreaContributions>(`/admin/areas/${id}/contributions`),
  monitoring: (id: string) => apiClient.get<AreaMonitoringSummary>(`/admin/areas/${id}/monitoring`),
  carbon: (id: string) => apiClient.get<AreaCarbonSummary>(`/admin/areas/${id}/carbon`),
  createStratum: (id: string, input: Record<string, unknown>) =>
    apiClient.post<AreaCarbonStratum, Record<string, unknown>>(`/admin/areas/${id}/carbon/strata`, input),
  updateStratum: (id: string, stratumId: string, input: Record<string, unknown>) =>
    apiClient.patch<AreaCarbonStratum, Record<string, unknown>>(
      `/admin/areas/${id}/carbon/strata/${stratumId}`,
      input
    ),
  deleteStratum: (id: string, stratumId: string) =>
    apiClient.delete<{ id: string }>(`/admin/areas/${id}/carbon/strata/${stratumId}`),
  measurements: (id: string, params?: Record<string, unknown>) =>
    apiClient.getPaginated<AreaMeasurement>(`/admin/areas/${id}/measurements`, { params }),
  measurementEvidence: (id: string) =>
    apiClient.get<{ url: string }>(`/evidence/${encodeURIComponent(id)}/url`),
  createMeasurement: (id: string, input: Record<string, unknown>) =>
    apiClient.post<AreaMeasurement, Record<string, unknown>>(`/admin/areas/${id}/measurements`, input),
  zones: async (areaId: string) => {
    const response = await apiClient.getPaginated<AreaZone>(`/admin/areas/${areaId}/zones`, {
      params: { page: 1, limit: 100 }
    })
    return response.data
  },
  createZone: (areaId: string, input: AreaZoneInput) =>
    apiClient.post<AreaZone, AreaZoneInput>(`/admin/areas/${areaId}/zones`, input),
  updateZone: (areaId: string, zoneId: string, input: AreaZoneInput) =>
    apiClient.patch<AreaZone, AreaZoneInput>(
      `/admin/areas/${areaId}/zones/${zoneId}`,
      input
    ),
  updateAreaAdoption: (areaId: string, input: { adoption_price?: number | null; is_sellable?: boolean }) =>
    apiClient.patch<Area, { adoption_price?: number | null; is_sellable?: boolean }>(
      `/admin/areas/${areaId}/adoption`,
      input
    ),
  areaCatalog: () => apiClient.get<AreaCatalogItem[]>('/catalog/areas'),
  deleteZone: (areaId: string, zoneId: string) =>
    apiClient.delete<{ id: string; deleted: boolean }>(`/admin/areas/${areaId}/zones/${zoneId}`)
}

export async function readDocument(file: File): Promise<AreaDocumentInput> {
  validateDocument(file)
  const data = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () =>
      typeof reader.result === 'string'
        ? resolve(reader.result.split(',')[1])
        : reject(new Error('Gagal membaca dokumen.'))
    reader.onerror = () => reject(new Error('Gagal membaca dokumen.'))
    reader.readAsDataURL(file)
  })
  return { name: file.name, mime: file.type as AreaDocumentInput['mime'], base64: data }
}

async function parseShapefileZip(buffer: ArrayBuffer): Promise<ImportLayer[]> {
  const { unzipSync } = await import('fflate')
  const names: string[] = []
  let totalBytes = 0
  unzipSync(new Uint8Array(buffer), {
    filter: entry => {
      names.push(entry.name.toLowerCase())
      totalBytes += entry.originalSize
      if (totalBytes > 50 * 1024 * 1024) throw new Error('Isi ZIP maksimal 50 MB setelah diekstrak.')
      return false
    }
  })
  const shapes = names.filter(name => name.endsWith('.shp'))
  if (!shapes.length) throw new Error('ZIP harus berisi file SHP.')
  for (const shape of shapes) {
    const base = shape.slice(0, -4)
    if (!['.shx', '.dbf', '.prj'].every(extension => names.includes(base + extension)))
      throw new Error('Setiap layer SHP harus dilengkapi SHX, DBF, dan PRJ agar proyeksinya jelas.')
  }
  const shp = (await import('shpjs')).default
  const result = await shp(buffer)
  return (Array.isArray(result) ? result : [result]).map((layer, index) => {
    const geometry = parseGeoJson(layer)
    return {
      name: layer.fileName || `Layer ${index + 1}`,
      geometry: {
        type: 'MultiPolygon',
        coordinates: geometry.type === 'Polygon' ? [geometry.coordinates] : geometry.coordinates
      }
    }
  })
}

async function readGeoJsonFile(file: File): Promise<ImportLayer[]> {
  let json: unknown
  try {
    json = JSON.parse(await file.text())
  } catch {
    throw new Error('File GeoJSON bukan JSON yang valid.')
  }
  const geometry = parseGeoJson(json)
  return [
    {
      name: file.name,
      geometry: {
        type: 'MultiPolygon',
        coordinates: geometry.type === 'Polygon' ? [geometry.coordinates] : geometry.coordinates
      }
    }
  ]
}

export async function readBoundaryFile(file: File): Promise<ImportLayer[]> {
  return readBoundaryFiles([file])
}

/**
 * Membaca satu file ZIP/GeoJSON atau sekumpulan file SHP lepas
 * (.shp + .shx + .dbf + .prj) yang dipilih bersamaan.
 */
export async function readBoundaryFiles(files: File[]): Promise<ImportLayer[]> {
  if (!files.length) throw new Error('Pilih file batas kawasan terlebih dahulu.')
  const totalSize = files.reduce((sum, file) => sum + file.size, 0)
  if (totalSize > MAX_IMPORT_BYTES) throw new Error('Total file batas maksimal 10 MB.')

  if (files.length === 1) {
    const file = files[0]
    if (/\.zip$/i.test(file.name)) return parseShapefileZip(await file.arrayBuffer())
    if (/\.(geojson|json)$/i.test(file.name)) return readGeoJsonFile(file)
    if (/\.shp$/i.test(file.name)) {
      throw new Error(
        'File .shp lepas membutuhkan .shx, .dbf, dan .prj. Pilih keempat file sekaligus (tahan Ctrl/Shift saat memilih) atau kemas dalam ZIP.'
      )
    }
    throw new Error(
      'Gunakan satu .geojson/.json, satu .zip shapefile (.shp/.shx/.dbf/.prj), atau pilih sekumpulan file .shp/.shx/.dbf/.prj sekaligus.'
    )
  }

  const byExtension = (extension: string) =>
    files.filter(file => file.name.toLowerCase().endsWith(extension))

  const shpFiles = byExtension('.shp')
  if (!shpFiles.length) {
    throw new Error('Pilih satu file .zip/.geojson, atau sertakan file .shp bersama .shx, .dbf, dan .prj.')
  }
  const zipEntries: Record<string, Uint8Array> = {}
  const baseNames = new Set<string>()
  for (const file of files) {
    const lower = file.name.toLowerCase()
    const extension = ['.shp', '.shx', '.dbf', '.prj'].find(ext => lower.endsWith(ext))
    if (!extension) {
      throw new Error(`File ${file.name} bukan komponen shapefile (.shp/.shx/.dbf/.prj).`)
    }
    const base = lower.slice(0, -extension.length)
    baseNames.add(base)
    zipEntries[lower] = new Uint8Array(await file.arrayBuffer())
  }
  for (const base of baseNames) {
    if (!['.shp', '.shx', '.dbf', '.prj'].every(extension => `${base}${extension}` in zipEntries)) {
      throw new Error(
        `Shapefile ${base} belum lengkap. Sertakan .shp, .shx, .dbf, dan .prj untuk setiap layer.`
      )
    }
  }
  const { zipSync } = await import('fflate')
  const zipped = zipSync(zipEntries, { level: 0 })
  return parseShapefileZip(zipped.buffer.slice(zipped.byteOffset, zipped.byteOffset + zipped.byteLength) as ArrayBuffer)
}
