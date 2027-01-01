import { apiClient } from '@/libs/api'

import type { InventoryFilters, InventoryRow, ReportArea } from './types'

export const reportsApi = {
  areas: (signal: AbortSignal) => apiClient.get<ReportArea[]>('/reports/areas', { signal }),
  inventory: (filters: InventoryFilters, signal: AbortSignal) =>
    apiClient.get<InventoryRow[]>('/reports/inventory', {
      signal,
      params: {
        area_id: filters.area_id || undefined,
        start_date: filters.start_date || undefined,
        end_date: filters.end_date || undefined
      }
    })
}
