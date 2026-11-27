// React Imports
import type { ReactNode } from 'react'

// Third-party Imports
import classnames from 'classnames'

// Type Imports
import type { ChildrenType } from '@core/types'

// Component Imports
import LayoutContent from './components/vertical/LayoutContent'

// Util Imports
import { verticalLayoutClasses } from './utils/layoutClasses'

// Styled Component Imports
import StyledContentWrapper from './styles/vertical/StyledContentWrapper'

type VerticalLayoutProps = ChildrenType & {
  navigation?: ReactNode
  navbar?: ReactNode
  footer?: ReactNode
}

const VerticalLayout = (props: VerticalLayoutProps) => {
  // Props
  const { navbar, footer, navigation, children } = props

  return (
    <div
      className={classnames(verticalLayoutClasses.root, 'flex flex-auto')}
      style={{ height: '100dvh', maxHeight: '100dvh', width: '100%', overflow: 'hidden' }}
    >
      {navigation || null}
      <StyledContentWrapper
        className={classnames(verticalLayoutClasses.contentWrapper, 'flex flex-col min-is-0 is-full')}
      >
        {navbar || null}
        {/* Dedicated Scrollable Main Container so Sidebar & Top Navbar stay 100% sticky */}
        <div
          id='kanopi-main-scroll'
          className='flex flex-col flex-1 min-bs-0 overflow-y-auto overflow-x-hidden is-full'
          style={{ flex: '1 1 0%', minHeight: 0, overflowY: 'auto', overflowX: 'hidden', width: '100%' }}
        >
          <LayoutContent>{children}</LayoutContent>
          {footer || null}
        </div>
      </StyledContentWrapper>
    </div>
  )
}

export default VerticalLayout
