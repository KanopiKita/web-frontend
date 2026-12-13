'use client'

import { useMemo } from 'react'

import { useAccess } from '@/features/access/hooks/useAccess'

export type KanopiRoleCode = 'SUPERADMIN' | 'ADMIN' | 'AREA_OWNER' | 'SURVEYOR' | 'ADOPTER' | 'USER'

export interface ActiveSessionUser {
  id?: string
  name: string
  email: string
  role: KanopiRoleCode
}

export function normalizeRoleCode(rawRole?: string | null): KanopiRoleCode {
  const upper = (rawRole || '').toUpperCase().trim()

  if (upper === 'AREA_OWNER' || upper === 'OWNER') return 'AREA_OWNER'
  if (upper === 'SURVEYOR') return 'SURVEYOR'
  if (upper === 'ADOPTER') return 'ADOPTER'
  if (upper === 'SUPERADMIN') return 'SUPERADMIN'
  if (upper === 'ADMIN') return 'ADMIN'

  return 'USER'
}

const ROLE_CHANGED_EVENT = 'kanopi:role-changed'

export function broadcastRoleChange(user: ActiveSessionUser) {
  if (typeof window === 'undefined') return
  window.dispatchEvent(new CustomEvent(ROLE_CHANGED_EVENT, { detail: user }))
}

/**
 * Compatibility hook for legacy views. New code should use useAccess/useCan.
 */
export function useActiveRole() {
  const { access } = useAccess()

  return useMemo(() => {
    const primaryRole = access?.roles[0]
    const role = normalizeRoleCode(primaryRole?.code)

    return {
      user: access?.user ?? { id: '', name: '', email: '' },
      role,
      capabilities: access?.capabilities ?? [],
      permissions: access?.permissions ?? [],
      roleDef: {
        code: role,
        label: primaryRole?.name ?? role,
        shortLabel: primaryRole?.name ?? role,
        color: '#176B4D',
        bgColor: '#E7F3EC',
        borderColor: '#B8DEC8',
        icon: 'ri-shield-user-line',
        description: primaryRole?.name ?? ''
      },
      switchingRole: false,
      changeRole: async () => {
        throw new Error('Pergantian role dilakukan oleh administrator melalui halaman RBAC.')
      }
    }
  }, [access])
}
