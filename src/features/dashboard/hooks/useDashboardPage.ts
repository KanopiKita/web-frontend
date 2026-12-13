'use client'

import { useMemo } from 'react'

import { useActiveRole } from '@/libs/rbacConfig'

import { getDashboardErrorMessage } from '../errors'
import {
  getDashboardKpis,
  getDashboardQuickActions,
  getHealthDistribution,
  toPendingReviewRows
} from '../lib'
import { useDashboardSummary, useDashboardTrees } from './useDashboard'

export function useDashboardPage() {
  const { user, role, roleDef } = useActiveRole()
  const scope = `${user.id}:${role}`

  const summary = useDashboardSummary(scope)
  const trees = useDashboardTrees(scope, role)

  const kpis = useMemo(() => getDashboardKpis(summary.data), [summary.data])
  const pendingReviews = useMemo(() => toPendingReviewRows(trees.data ?? []), [trees.data])
  const health = useMemo(() => getHealthDistribution(summary.data), [summary.data])
  const quickActions = useMemo(() => getDashboardQuickActions(role), [role])

  const queryError = summary.error ?? trees.error

  return {
    role,
    roleDef,
    kpis,
    pendingReviews,
    health,
    quickActions,
    totalTrees: summary.data?.totalTrees,
    isPendingReviewsLoading: trees.isLoading,
    error: queryError
      ? getDashboardErrorMessage(queryError, 'Gagal memuat data dashboard.')
      : null
  }
}
