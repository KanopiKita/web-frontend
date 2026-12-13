import { apiClient } from '@/libs/api'

import type { DashboardAggregates, DashboardTree } from './types'

export const dashboardApi = {
  summary(): Promise<DashboardAggregates> {
    return apiClient.get<DashboardAggregates>('/dashboard/summary')
  },

  adminTrees(): Promise<DashboardTree[]> {
    return apiClient.get<DashboardTree[]>('/admin/trees')
  },

  publicTrees(): Promise<DashboardTree[]> {
    return apiClient.get<DashboardTree[]>('/trees')
  }
}
