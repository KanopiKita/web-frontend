import { Suspense } from 'react'

import type { ChildrenType } from '@core/types'

import DashboardAccessBoundary from '@components/layout/shared/DashboardAccessBoundary'
import DashboardShellSkeleton from '@components/layout/shared/DashboardShellSkeleton'

const Layout = (props: ChildrenType) => {
  const { children } = props

  return (
    <Suspense fallback={<DashboardShellSkeleton />}>
      <DashboardAccessBoundary>{children}</DashboardAccessBoundary>
    </Suspense>
  )
}

export default Layout
