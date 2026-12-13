'use client'

import { useEffect } from 'react'
import { usePathname } from 'next/navigation'

// Third-party Imports
import classnames from 'classnames'

// Type Imports
import type { ChildrenType } from '@core/types'

// Hook Imports
import { useSettings } from '@core/hooks/useSettings'

// Util Imports
import { verticalLayoutClasses } from '@layouts/utils/layoutClasses'

// Styled Component Imports
import StyledMain from '@layouts/styles/shared/StyledMain'
import AccessRouteGuard from '@components/layout/shared/AccessRouteGuard'

const LayoutContent = ({ children }: ChildrenType) => {
  // Hooks
  const { settings } = useSettings()
  const pathname = usePathname()

  // Reset scroll container to top on route navigation
  useEffect(() => {
    const scrollEl = document.getElementById('kanopi-main-scroll')
    if (scrollEl) {
      scrollEl.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior })
    }
  }, [pathname])

  // Vars
  const contentCompact = settings.contentWidth === 'compact'
  const contentWide = settings.contentWidth === 'wide'

  return (
    <StyledMain
      isContentCompact={contentCompact}
      className={classnames(verticalLayoutClasses.content, 'flex-auto', {
        [`${verticalLayoutClasses.contentCompact} is-full`]: contentCompact,
        [verticalLayoutClasses.contentWide]: contentWide
      })}
    >
      <AccessRouteGuard>{children}</AccessRouteGuard>
    </StyledMain>
  )
}

export default LayoutContent
