'use client'

import { useQuery } from '@tanstack/react-query'

import { dashboardApi } from '../api'
import { dashboardQueryKeys } from '../queryKeys'
import type { DashboardAggregates, DashboardTree } from '../types'

export function useDashboardSummary(scope: string) {
  return useQuery<DashboardAggregates>({
    queryKey: dashboardQueryKeys.summary(scope),
    queryFn: dashboardApi.summary,
    staleTime: 30_000
  })
}

export function useDashboardTrees(scope: string, enabled: boolean) {
  return useQuery<DashboardTree[]>({
    queryKey: dashboardQueryKeys.trees(scope, 'review'),
    queryFn: dashboardApi.adminTrees,
    enabled,
    staleTime: 30_000
  })
}
