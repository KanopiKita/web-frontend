'use client'

import { useMemo } from 'react'

import { useActiveRole } from '@/libs/rbacConfig'
import { useAccess } from '@/features/access/hooks/useAccess'
import { hasPermission, isRouteAllowed } from '@/features/access/lib'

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
  const { access } = useAccess()
  const scope = `${user.id}:${access?.role_codes.join(',') ?? role}`
  const canReview = hasPermission(access, 'trees.publish') || hasPermission(access, 'tree.publish') ||
    Boolean(access?.capabilities.includes('tree.publish'))

  const summary = useDashboardSummary(scope)
  const trees = useDashboardTrees(scope, canReview)

  const kpis = useMemo(() => getDashboardKpis(summary.data), [summary.data])
  const pendingReviews = useMemo(() => toPendingReviewRows(trees.data ?? []), [trees.data])
  const health = useMemo(() => getHealthDistribution(summary.data), [summary.data])
  const quickActions = useMemo(
    () => getDashboardQuickActions(role).filter(action => isRouteAllowed(access, action.href)),
    [access, role]
  )

  const queryError = summary.error ?? trees.error

  return {
    role,
    roleDef,
    roleLabel: access?.roles[0]?.name ?? roleDef.label,
    canReview,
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
