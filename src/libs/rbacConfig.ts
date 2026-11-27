'use client'

import { useState, useEffect, useCallback } from 'react'

import { KanopiApi, persistAuthSession } from '@/libs/apiClient'

export type KanopiRoleCode = 'SUPERADMIN' | 'ADMIN' | 'AREA_OWNER' | 'SURVEYOR' | 'ADOPTER' | 'USER'

export interface RoleMenuItem {
  label: string
  href: string
  icon: string
  category: string
  badge?: {
    text: string
    bg: string
    color: string
  }
  allowedRoles: KanopiRoleCode[]
}

export interface RoleMenuChild {
  label: string
  href: string
  icon?: string
}

export interface RoleMenuSection {
  sectionLabel?: string
  items: {
    label: string
    href: string
    icon: string
    disabled?: boolean
    badge?: {
      text: string
      bg: string
      color: string
    }
    children?: RoleMenuChild[]
  }[]
}

export interface RoleDefinition {
  code: KanopiRoleCode
  label: string
  shortLabel: string
  email: string
  defaultName: string
  color: string
  bgColor: string
  borderColor: string
  icon: string
  description: string
  allowedRoutes: string[]
}

export const ROLE_DEFINITIONS: Record<KanopiRoleCode, RoleDefinition> = {
  USER: {
    code: 'USER', label: 'Akun Umum', shortLabel: 'Akun', email: '', defaultName: '',
    color: '#176B4D', bgColor: '#E7F3EC', borderColor: '#B8DEC8', icon: 'ri-user-line',
    description: 'Akun belum memiliki akses operasional.', allowedRoutes: ['/dashboard', '/settings/account', '/about']
  },
  ADMIN: {
    code: 'ADMIN', label: 'Admin Organisasi', shortLabel: 'Admin', email: '', defaultName: '',
    color: '#176B4D', bgColor: '#E7F3EC', borderColor: '#B8DEC8', icon: 'ri-shield-user-line',
    description: 'Mengelola operasional dalam organisasi aktif, bukan administrasi platform.',
    allowedRoutes: ['/dashboard', '/areas', '/trees', '/surveys', '/calendar', '/incidents', '/adoptions', '/carbon-certificates', '/master/evidence', '/settings/account', '/about']
  },
  SUPERADMIN: {
    code: 'SUPERADMIN',
    label: 'Super Admin Platform',
    shortLabel: 'Super Admin',
    email: 'admin@kanopikita.id',
    defaultName: 'Super Admin Kanopi',
    color: '#176B4D',
    bgColor: '#E7F3EC',
    borderColor: '#B8DEC8',
    icon: 'ri-shield-star-line',
    description: 'Akses penuh ke seluruh modul operasional, WebGIS, verifikasi survei, transaksi adopsi, master data, dan konfigurasi sistem.',
    allowedRoutes: [
      '/dashboard',
      '/areas',
      '/trees',
      '/surveys',
      '/adoptions',
      '/carbon-certificates',
      '/incidents',
      '/calendar',
      '/users',
      '/admin/onboarding',
      '/master/species',
      '/master/form-templates',
      '/master/organizations',
      '/master/evidence',
      '/settings/account',
      '/settings/system',
      '/settings/audit-log',
      '/about'
    ]
  },
  AREA_OWNER: {
    code: 'AREA_OWNER',
    label: 'Pengelola Kawasan (Area Owner)',
    shortLabel: 'Area Owner',
    email: 'owner@kanopikita.id',
    defaultName: 'Pengelola Kawasan Muara Gembong',
    color: '#2B6CB0',
    bgColor: '#E8F2FA',
    borderColor: '#BEE3F8',
    icon: 'ri-map-pin-user-line',
    description: 'Mengelola batas polygon kawasan, menugaskan surveyor, memverifikasi survei pohon kawasan, menangani insiden, dan memantau adopsi.',
    allowedRoutes: [
      '/dashboard',
      '/areas',
      '/trees',
      '/surveys',
      '/calendar',
      '/incidents',
      '/master/evidence',
      '/adoptions',
      '/carbon-certificates',
      '/settings/account',
      '/about'
    ]
  },
  SURVEYOR: {
    code: 'SURVEYOR',
    label: 'Surveyor Lapangan',
    shortLabel: 'Surveyor',
    email: 'surveyor@kanopikita.id',
    defaultName: 'Budi Field Surveyor',
    color: '#B7791F',
    bgColor: '#FEF6E6',
    borderColor: '#FBD38D',
    icon: 'ri-compass-3-line',
    description: 'Menjalankan jadwal penugasan lapangan, memetakan titik koordinat pohon, mengunggah bukti foto ber-geotag EXIF, dan melaporkan insiden.',
    allowedRoutes: ['/settings/account', '/about']
  },
  ADOPTER: {
    code: 'ADOPTER',
    label: 'Adopter Pohon & Mitra CSR',
    shortLabel: 'Adopter',
    email: 'adopter@kanopikita.id',
    defaultName: 'Siti Lestari (Adopter)',
    color: '#21865B',
    bgColor: '#E7F3EC',
    borderColor: '#C6E3D2',
    icon: 'ri-hand-heart-line',
    description: 'Memilih paket adopsi pohon, memantau pertumbuhan & peta lokasi pohon adopsi, serta mengunduh sertifikat serapan karbon.',
    allowedRoutes: [
      '/dashboard',
      '/adoptions',
      '/carbon-certificates',
      '/areas',
      '/trees',
      '/incidents',
      '/settings/account',
      '/about'
    ]
  }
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

export function isRouteAllowedForRole(pathname: string, role: KanopiRoleCode): boolean {
  const cleanPath = pathname.split('?')[0].replace(/\/$/, '') || '/dashboard'

  if (cleanPath === '/' || cleanPath === '/home') return true

  const def = ROLE_DEFINITIONS[role] || ROLE_DEFINITIONS.USER

  return def.allowedRoutes.some(route => cleanPath === route || cleanPath.startsWith(`${route}/`))
}

export function getAllowedRolesForRoute(pathname: string): KanopiRoleCode[] {
  const cleanPath = pathname.split('?')[0].replace(/\/$/, '') || '/dashboard'

  return (Object.keys(ROLE_DEFINITIONS) as KanopiRoleCode[]).filter(role =>
    isRouteAllowedForRole(cleanPath, role)
  )
}

export function getMenuSectionsForRole(role: KanopiRoleCode): RoleMenuSection[] {
  switch (role) {
    case 'USER':
      return [
        {
          sectionLabel: 'AKUN',
          items: [
            { label: 'Dashboard', href: '/dashboard', icon: 'ri-dashboard-line' },
            { label: 'Profil Akun', href: '/settings/account', icon: 'ri-user-line' }
          ]
        },
        {
          sectionLabel: 'FITUR TERKUNCI',
          items: [
            { label: 'Kawasan', href: '/areas', icon: 'ri-map-2-line', disabled: true },
            { label: 'Pohon', href: '/trees', icon: 'ri-plant-line', disabled: true },
            { label: 'Survei', href: '/surveys', icon: 'ri-kanban-view', disabled: true },
            { label: 'Kalender', href: '/calendar', icon: 'ri-calendar-line', disabled: true },
            { label: 'Insiden', href: '/incidents', icon: 'ri-alarm-warning-line', disabled: true },
            { label: 'Adopsi', href: '/adoptions', icon: 'ri-hand-heart-line', disabled: true },
            {
              label: 'Sertifikat',
              href: '/carbon-certificates',
              icon: 'ri-award-line',
              disabled: true
            }
          ]
        }
      ]
    case 'ADMIN':
    case 'AREA_OWNER':
      return [
        {
          items: [
            { label: 'Dashboard Kawasan', href: '/dashboard', icon: 'ri-dashboard-line' }
          ]
        },
        {
          sectionLabel: 'KAWASAN & KONSERVASI',
          items: [
            { label: 'Peta & Batas Kawasan', href: '/areas', icon: 'ri-map-2-line' },
            { label: 'Inventaris Pohon Kawasan', href: '/trees', icon: 'ri-plant-line' },
            {
              label: 'Verifikasi Survei Lapangan',
              href: '/surveys',
              icon: 'ri-kanban-view',
              badge: { text: '2', bg: '#FEF6E6', color: '#D99A25' }
            }
          ]
        },
        {
          sectionLabel: 'OPERASIONAL KAWASAN',
          items: [
            { label: 'Jadwal Penugasan Tim', href: '/calendar', icon: 'ri-calendar-line' },
            {
              label: 'Triage Insiden Kawasan',
              href: '/incidents',
              icon: 'ri-alarm-warning-line',
              badge: { text: '2', bg: '#FDECEC', color: '#D94B4B' }
            },
            { label: 'Dokumen SK & Bukti Foto', href: '/master/evidence', icon: 'ri-folder-shield-2-line' }
          ]
        },
        {
          sectionLabel: 'ADOPSI & KARBON KAWASAN',
          items: [
            { label: 'Pantauan Adopsi Pohon', href: '/adoptions', icon: 'ri-hand-heart-line' },
            { label: 'Sertifikat & Karbon', href: '/carbon-certificates', icon: 'ri-award-line' }
          ]
        },
        {
          sectionLabel: 'PENGATURAN AKUN',
          items: [
            { label: 'Kelola Akun & Profil', href: '/settings/account', icon: 'ri-shield-user-line' }
          ]
        }
      ]

    case 'SURVEYOR':
      return [{ items: [{ label: 'Profil & Akses Mobile', href: '/settings/account', icon: 'ri-smartphone-line' }] }]

    case 'ADOPTER':
      return [
        {
          items: [
            { label: 'Portofolio Adopsi Saya', href: '/dashboard', icon: 'ri-dashboard-line' }
          ]
        },
        {
          sectionLabel: 'ADOPSI & JEJAK KARBON',
          items: [
            { label: 'Katalog & Order Adopsi', href: '/adoptions', icon: 'ri-hand-heart-line' },
            { label: 'Sertifikat & Karbon Saya', href: '/carbon-certificates', icon: 'ri-award-line' }
          ]
        },
        {
          sectionLabel: 'EKSPLORASI KONSERVASI',
          items: [
            { label: 'Eksplorasi Peta Kawasan', href: '/areas', icon: 'ri-map-2-line' },
            { label: 'Katalog Pohon Konservasi', href: '/trees', icon: 'ri-plant-line' },
            { label: 'Pantauan Kondisi Pohon', href: '/incidents', icon: 'ri-heart-pulse-line' }
          ]
        },
        {
          sectionLabel: 'PENGATURAN AKUN',
          items: [
            { label: 'Kelola Akun & Profil', href: '/settings/account', icon: 'ri-shield-user-line' }
          ]
        }
      ]

    case 'SUPERADMIN':
    default:
      return [
        {
          items: [
            { label: 'Dashboard Ringkasan', href: '/dashboard', icon: 'ri-dashboard-line' }
          ]
        },
        {
          sectionLabel: 'KONSERVASI & SPASIAL',
          items: [
            { label: 'Kawasan & WebGIS', href: '/areas', icon: 'ri-map-2-line' },
            { label: 'Inventaris & Review Pohon', href: '/trees', icon: 'ri-plant-line' },
            {
              label: 'Survei & Kanban Board',
              href: '/surveys',
              icon: 'ri-kanban-view',
              badge: { text: '2', bg: '#FEF6E6', color: '#D99A25' }
            }
          ]
        },
        {
          sectionLabel: 'ADOPSI & TRANSAKSI',
          items: [
            { label: 'Adopsi & Invoice', href: '/adoptions', icon: 'ri-hand-heart-line' },
            { label: 'Sertifikat & Karbon', href: '/carbon-certificates', icon: 'ri-award-line' }
          ]
        },
        {
          sectionLabel: 'OPERASIONAL & TIM',
          items: [
            {
              label: 'Triage Insiden Pohon',
              href: '/incidents',
              icon: 'ri-alarm-warning-line',
              badge: { text: '2', bg: '#FDECEC', color: '#D94B4B' }
            },
            { label: 'Jadwal Monitoring', href: '/calendar', icon: 'ri-calendar-line' },
            {
              label: 'Verifikasi',
              href: '/admin/onboarding',
              icon: 'ri-shield-check-line',
              children: [
                {
                  label: 'Semua Pengajuan',
                  href: '/admin/onboarding',
                  icon: 'ri-list-check-2'
                },
                {
                  label: 'Pengelola Lahan',
                  href: '/admin/onboarding/pengelola-lahan',
                  icon: 'ri-plant-line'
                },
                {
                  label: 'Adopter',
                  href: '/admin/onboarding/adopter',
                  icon: 'ri-hand-heart-line'
                },
                {
                  label: 'Surveyor',
                  href: '/admin/onboarding/surveyor',
                  icon: 'ri-compass-3-line'
                }
              ]
            },
            { label: 'Pengguna & RBAC', href: '/users', icon: 'ri-user-settings-line' }
          ]
        },
        {
          sectionLabel: 'MASTER DATA & DOKUMEN',
          items: [
            { label: 'Master Spesies Pohon', href: '/master/species', icon: 'ri-seedling-line' },
            { label: 'Template Form Survei', href: '/master/form-templates', icon: 'ri-survey-line' },
            { label: 'Organisasi & Mitra', href: '/master/organizations', icon: 'ri-building-2-line' },
            { label: 'Pusat Dokumen & Bukti', href: '/master/evidence', icon: 'ri-folder-shield-2-line' }
          ]
        },
        {
          sectionLabel: 'PENGATURAN & AUDIT',
          items: [
            { label: 'Kelola Akun & Profil', href: '/settings/account', icon: 'ri-shield-user-line' },
            { label: 'Kredensial Map & Sistem', href: '/settings/system', icon: 'ri-key-2-line' },
            { label: 'Audit Log Aktivitas', href: '/settings/audit-log', icon: 'ri-history-line' }
          ]
        }
      ]
  }
}

export interface ActiveSessionUser {
  id?: string
  name: string
  email: string
  role: KanopiRoleCode
}

const ROLE_CHANGED_EVENT = 'kanopi:role-changed'

export function broadcastRoleChange(user: ActiveSessionUser) {
  if (typeof window === 'undefined') return
  window.dispatchEvent(new CustomEvent(ROLE_CHANGED_EVENT, { detail: user }))
}

export async function switchActiveRoleSession(targetRole: KanopiRoleCode): Promise<ActiveSessionUser> {
  if (process.env.NEXT_PUBLIC_ENABLE_DEMO_ROLE_SWITCH !== 'true') {
    throw new Error('Pergantian akun demo tidak diaktifkan. Gunakan login akun yang berwenang.');
  }

  const def = ROLE_DEFINITIONS[targetRole];

  if (!def.email) throw new Error('Role ini tidak memiliki akun demo.');
  const res = await KanopiApi.login({ email: def.email, password: 'Password123!' });

  if (!res?.access_token) throw new Error('Login akun tujuan gagal.');

  const user: ActiveSessionUser = { id: res.user.id, name: res.user.name, email: res.user.email,
    role: normalizeRoleCode(res.user.role) };

  persistAuthSession({ access_token: res.access_token, refresh_token: res.refresh_token, user }, true);
  broadcastRoleChange(user);

  return user;
}

export function useActiveRole() {
  const [user, setUser] = useState<ActiveSessionUser>({
    name: '',
    email: '',
    role: 'USER'
  })

  const [capabilities, setCapabilities] = useState<string[]>([])
  const [switchingRole, setSwitchingRole] = useState(false)

  useEffect(() => {
    let cancelled = false
    let generation = 0

    const loadVerifiedProfile = async () => {
      const currentGeneration = ++generation

      try {
        const profile = await KanopiApi.getCurrentUser()

        if (cancelled || currentGeneration !== generation) return
        setCapabilities(profile.capabilities ?? [])
        setUser({ id: profile.id, name: profile.name, email: profile.email,
          role: normalizeRoleCode(profile.active_role) })
      } catch {
        if (!cancelled && currentGeneration === generation) {
          setCapabilities([])
          setUser({ name: '', email: '', role: 'USER' })
        }
      }
    }

    void loadVerifiedProfile()

    const handleCustomEvent = () => {
      setCapabilities([])
      setUser({ name: '', email: '', role: 'USER' })
      void loadVerifiedProfile()
    }

    const handleStorage = (e: StorageEvent) => {
      if (e.key === 'user') handleCustomEvent()
    }

    window.addEventListener(ROLE_CHANGED_EVENT, handleCustomEvent)
    window.addEventListener('storage', handleStorage)

    return () => {
      cancelled = true
      window.removeEventListener(ROLE_CHANGED_EVENT, handleCustomEvent)
      window.removeEventListener('storage', handleStorage)
    }
  }, [])

  const changeRole = useCallback(async (targetRole: KanopiRoleCode) => {
    setSwitchingRole(true)

    try {
      return await switchActiveRoleSession(targetRole)
    } finally {
      setSwitchingRole(false)
    }
  }, [])

  return {
    user,
    role: user.role,
    capabilities,
    roleDef: ROLE_DEFINITIONS[user.role] || ROLE_DEFINITIONS.USER,
    switchingRole,
    changeRole
  }
}
