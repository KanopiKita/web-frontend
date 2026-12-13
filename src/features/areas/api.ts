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
  AreaMeasurement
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
  createMeasurement: (id: string, input: Record<string, unknown>) =>
    apiClient.post<AreaMeasurement, Record<string, unknown>>(`/admin/areas/${id}/measurements`, input)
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

export async function readBoundaryFile(file: File): Promise<ImportLayer[]> {
  if (file.size > MAX_IMPORT_BYTES) throw new Error('File batas maksimal 10 MB.')
  if (/\.zip$/i.test(file.name)) {
    const buffer = await file.arrayBuffer()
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
  if (!/\.(geojson|json)$/i.test(file.name)) throw new Error('Gunakan .geojson, .json, atau .zip shapefile.')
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
