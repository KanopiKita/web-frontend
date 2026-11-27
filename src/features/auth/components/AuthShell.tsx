'use client'

import Link from '@components/Link'
import Logo from '@components/layout/shared/Logo'

import AuthBrandPanel from './AuthBrandPanel'
import type { AuthShellProps } from '../types'

const PANEL_WIDTH = {
  md: 'md:is-[520px]',
  lg: 'md:is-[540px]'
} as const

const CONTENT_WIDTH = {
  md: 'max-is-[420px]',
  lg: 'max-is-[440px]'
} as const

const AuthShell = ({ headline, description, points, panelWidth = 'md', children }: AuthShellProps) => {
  return (
    <div className='flex min-bs-[100dvh] is-full'>
      <AuthBrandPanel headline={headline} description={description} points={points} />

      <div
        className={`relative flex bs-full min-bs-[100dvh] is-full flex-col items-center justify-center overflow-y-auto bg-backgroundPaper p-6 md:p-12 ${PANEL_WIDTH[panelWidth]}`}
      >
        <Link href='/' className='absolute block-start-5 inline-start-6 sm:block-start-[38px] sm:inline-start-[38px]'>
          <Logo />
        </Link>

        <div className={`flex is-full flex-col gap-5 mbs-16 md:mbs-0 ${CONTENT_WIDTH[panelWidth]}`}>
          {children}
        </div>
      </div>
    </div>
  )
}

export default AuthShell
