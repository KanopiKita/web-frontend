'use client'

import { useQuery } from '@tanstack/react-query'

import type { KanopiRoleCode } from '@/libs/rbacConfig'

import { dashboardApi } from '../api'
import { dashboardQueryKeys } from '../queryKeys'
import type { DashboardAggregates, DashboardTree } from '../types'

function isAdminScope(role: KanopiRoleCode): boolean {
  return role === 'SUPERADMIN' || role === 'AREA_OWNER'
}

export function useDashboardSummary(scope: string) {
  return useQuery<DashboardAggregates>({
    queryKey: dashboardQueryKeys.summary(scope),
    queryFn: dashboardApi.summary,
    staleTime: 30_000
  })
}

export function useDashboardTrees(scope: string, role: KanopiRoleCode) {
  return useQuery<DashboardTree[]>({
    queryKey: dashboardQueryKeys.trees(scope, role),
    queryFn: () => (isAdminScope(role) ? dashboardApi.adminTrees() : dashboardApi.publicTrees()),
    staleTime: 30_000
  })
}
