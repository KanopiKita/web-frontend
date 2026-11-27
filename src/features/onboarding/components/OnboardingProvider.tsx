'use client'

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'

import OnboardingDialog from './OnboardingDialog'
import { useOnboarding } from '../hooks/useOnboarding'
import type { OnboardingStatus } from '../types'

const DISMISSED_KEY = 'kanopi_onboarding_dismissed'
const OPEN_EVENT = 'kanopi:open-onboarding'

const AUTO_OPEN_STATUSES: OnboardingStatus[] = [
  'NOT_STARTED',
  'DRAFT',
  'NEEDS_REVISION',
  'REJECTED'
]

interface OnboardingContextValue {
  status?: OnboardingStatus
  openOnboarding: () => void
}

const OnboardingContext = createContext<OnboardingContextValue | null>(null)

export function useOnboardingContext() {
  const context = useContext(OnboardingContext)

  if (!context) throw new Error('useOnboardingContext must be used inside OnboardingProvider')

  return context
}

export function OnboardingProvider({ children }: { children: ReactNode }) {
  const { query } = useOnboarding()
  const [open, setOpen] = useState(false)
  const status = query.data?.status

  const openOnboarding = useCallback(() => {
    sessionStorage.removeItem(DISMISSED_KEY)
    setOpen(true)
  }, [])

  const closeOnboarding = useCallback(() => {
    sessionStorage.setItem(DISMISSED_KEY, '1')
    setOpen(false)
  }, [])

  useEffect(() => {
    if (!status) return

    if (status === 'APPROVED') {
      sessionStorage.removeItem(DISMISSED_KEY)

      return
    }

    if (!AUTO_OPEN_STATUSES.includes(status)) return

    if (!sessionStorage.getItem(DISMISSED_KEY)) setOpen(true)
  }, [status])

  useEffect(() => {
    const handleOpen = () => openOnboarding()

    window.addEventListener(OPEN_EVENT, handleOpen)

    return () => window.removeEventListener(OPEN_EVENT, handleOpen)
  }, [openOnboarding])

  const value = useMemo(() => ({ status, openOnboarding }), [status, openOnboarding])

  return (
    <OnboardingContext.Provider value={value}>
      {children}
      <OnboardingDialog open={open} onClose={closeOnboarding} />
    </OnboardingContext.Provider>
  )
}
