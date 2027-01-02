import { apiClient } from '@/libs/api'
import type { ApiPaginated } from '@/libs/api'
import type {
  TreeRecord,
  TreeArea,
  TreeSpecies,
  TreeSession,
  TreeInput,
  TreeEditInput,
  TreeImageInput,
  TreeTemplate,
  TreeTemplateInput,
  TreeBulkInput,
  TreeBulkResult
} from './types'
import { validateTreeImage } from './lib'

async function listAll<T>(path: string) {
  const items: T[] = []
  for (let page = 1; ; page++) {
    const response: ApiPaginated<T> = await apiClient.getPaginated<T>(path, { params: { page, limit: 100 } })
    items.push(...response.data)
    if (!response.data.length || page >= response.meta.total_pages) return items
  }
}
export const treesApi = {
  session: () => apiClient.get<TreeSession>('/me'),
  list: async () => (await listAll<TreeRecord>('/admin/trees')).map(tree => ({
    ...tree,
    latitude: tree.latitude ?? null,
    longitude: tree.longitude ?? null,
    adoption_price: tree.adoption_price ?? null,
    photo_url: tree.photo_url ?? null
  })),
  areas: () => listAll<TreeArea>('/admin/areas'),
  species: () => apiClient.get<TreeSpecies[]>('/species'),
  create: (input: TreeInput) =>
    apiClient.post<TreeRecord>('/tree-registrations', input, { headers: { 'X-Idempotency-Key': input.client_uuid } }),
  bulkCreate: (input: TreeBulkInput) =>
    apiClient.post<TreeBulkResult>('/tree-registrations/bulk', input, {
      headers: { 'X-Idempotency-Key': `bulk-${crypto.randomUUID()}` }
    }),
  templates: () => apiClient.get<TreeTemplate[]>('/tree-templates'),
  createTemplate: (input: TreeTemplateInput) => apiClient.post<TreeTemplate, TreeTemplateInput>('/tree-templates', input),
  updateTemplate: (input: { id: string; data: Partial<TreeTemplateInput> & { is_active?: boolean } }) =>
    apiClient.patch<TreeTemplate, Partial<TreeTemplateInput> & { is_active?: boolean }>(
      `/tree-templates/${input.id}`,
      input.data
    ),
  deleteTemplate: (id: string) => apiClient.delete<{ id: string }>(`/tree-templates/${id}`),
  update: (input: { id: string; data: TreeEditInput }) =>
    apiClient.patch<TreeRecord>(`/admin/trees/${input.id}`, input.data),
  remove: (id: string) => apiClient.delete<{ id: string; deleted: boolean }>(`/admin/trees/${id}`),
  review: (input: { id: string; decision: 'APPROVED' | 'REVISION_REQUIRED'; notes: string }) =>
    apiClient.post(`/admin/trees/${input.id}/review`, { decision: input.decision, notes: input.notes }),
  publish: (id: string) => apiClient.post(`/admin/trees/${id}/publish`),
  availability: (input: { id: string; status: 'ELIGIBLE' | 'UNAVAILABLE' | 'SUSPENDED' }) =>
    apiClient.patch(`/admin/trees/${input.id}/availability`, { adoption_status: input.status })
}
export async function readTreeImage(file: File): Promise<TreeImageInput> {
  validateTreeImage(file)
  const base64 = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () =>
      typeof reader.result === 'string' ? resolve(reader.result.split(',')[1]) : reject(new Error('Foto gagal dibaca.'))
    reader.onerror = () => reject(new Error('Foto gagal dibaca.'))
    reader.readAsDataURL(file)
  })
  return { name: file.name, mime: file.type as TreeImageInput['mime'], base64 }
}
