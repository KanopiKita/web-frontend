import { apiClient } from '@/libs/api'
import type { ApiPaginated } from '@/libs/api'

import type { EvidenceArea, EvidenceItem } from './types'

async function listAll<T>(path: string): Promise<T[]> {
  const items: T[] = []
  let page = 1

  while (true) {
    const response: ApiPaginated<T> = await apiClient.getPaginated<T>(path, { params: { page, limit: 100 } })
    items.push(...response.data)
    if (!response.data.length || page >= response.meta.total_pages) return items
    page++
  }
}

export const evidenceApi = {
  list(): Promise<EvidenceItem[]> {
    return apiClient.get<EvidenceItem[]>('/evidence')
  },
  url(id: string): Promise<{ url: string; expires_in_seconds?: number }> {
    return apiClient.get<{ url: string; expires_in_seconds?: number }>(`/evidence/${encodeURIComponent(id)}/url`)
  },
  areas(): Promise<EvidenceArea[]> {
    return listAll<EvidenceArea>('/admin/areas')
  }
}
