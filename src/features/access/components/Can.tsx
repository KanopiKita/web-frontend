'use client'

import type { ReactNode } from 'react'

import { useCan } from '../hooks/useAccess'

type CanProps = {
  permission: string
  children: ReactNode
  fallback?: ReactNode
}

export default function Can({ permission, children, fallback = null }: CanProps) {
  const can = useCan()

  return <>{can(permission) ? children : fallback}</>
}
