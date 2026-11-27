'use client'

import { useState, useEffect, useCallback } from 'react'
import { KanopiApi, setAuthCookie } from '@/libs/apiClient'

export type KanopiRoleCode = 'SUPERADMIN' | 'AREA_OWNER' | 'SURVEYOR' | 'ADOPTER'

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

export interface RoleMenuSection {
  sectionLabel?: string
  items: {
    label: string
    href: string
    icon: string
    badge?: {
      text: string
      bg: string
      color: string
    }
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
    allowedRoutes: [
      '/dashboard',
      '/calendar',
      '/surveys',
      '/areas',
      '/trees',
      '/incidents',
      '/master/evidence',
      '/settings/account',
      '/about'
    ]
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
  return 'ADOPTER'
}

export function isRouteAllowedForRole(pathname: string, role: KanopiRoleCode): boolean {
  const cleanPath = pathname.split('?')[0].replace(/\/$/, '') || '/dashboard'
  if (cleanPath === '/' || cleanPath === '/home') return true
  const def = ROLE_DEFINITIONS[role] || ROLE_DEFINITIONS.SUPERADMIN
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
      return [
        {
          items: [
            { label: 'Ringkasan Tugas Lapangan', href: '/dashboard', icon: 'ri-dashboard-line' }
          ]
        },
        {
          sectionLabel: 'TUGAS & PEMETAAN LAPANGAN',
          items: [
            {
              label: 'Jadwal Penugasan Saya',
              href: '/calendar',
              icon: 'ri-calendar-check-line',
              badge: { text: '3', bg: '#E7F3EC', color: '#176B4D' }
            },
            { label: 'Submisi Survei Lapangan', href: '/surveys', icon: 'ri-kanban-view' },
            { label: 'Peta Kerja WebGIS', href: '/areas', icon: 'ri-map-2-line' },
            { label: 'Data Pohon Lapangan', href: '/trees', icon: 'ri-plant-line' }
          ]
        },
        {
          sectionLabel: 'PELAPORAN & BUKTI FISIK',
          items: [
            { label: 'Lapor Insiden Pohon', href: '/incidents', icon: 'ri-alarm-warning-line' },
            { label: 'Bukti Foto & Geotag EXIF', href: '/master/evidence', icon: 'ri-camera-lens-line' }
          ]
        },
        {
          sectionLabel: 'PENGATURAN AKUN',
          items: [
            { label: 'Kelola Akun & Profil', href: '/settings/account', icon: 'ri-shield-user-line' }
          ]
        }
      ]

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
  const res = await KanopiApi.login({ email: def.email, password: 'Password123!' });
  if (!res?.access_token) throw new Error('Login akun tujuan gagal.');
  const user: ActiveSessionUser = { id: res.user.id, name: res.user.name, email: res.user.email,
    role: normalizeRoleCode(res.user.role) };
  localStorage.setItem('access_token', res.access_token);
  localStorage.setItem('refresh_token', res.refresh_token);
  localStorage.setItem('user', JSON.stringify(user));
  setAuthCookie(res.access_token);
  broadcastRoleChange(user);
  return user;
}

export function useActiveRole() {
  const [user, setUser] = useState<ActiveSessionUser>({
    name: '',
    email: '',
    role: 'ADOPTER'
  })
  const [switchingRole, setSwitchingRole] = useState(false)

  const syncFromStorage = useCallback(() => {
    if (typeof window === 'undefined') return
    const raw = localStorage.getItem('user')
    if (!raw) return
    try {
      const parsed = JSON.parse(raw)
      const normalizedRole = normalizeRoleCode(parsed?.role || parsed?.active_role)
      const def = ROLE_DEFINITIONS[normalizedRole]
      setUser({
        id: parsed?.id,
        name: parsed?.name || def.defaultName,
        email: parsed?.email || def.email,
        role: normalizedRole
      })
    } catch {}
  }, [])

  useEffect(() => {
    syncFromStorage()

    const handleCustomEvent = (e: Event) => {
      const custom = e as CustomEvent<ActiveSessionUser>
      if (custom.detail?.role) {
        setUser({
          id: custom.detail.id,
          name: custom.detail.name,
          email: custom.detail.email,
          role: normalizeRoleCode(custom.detail.role)
        })
      } else {
        syncFromStorage()
      }
    }

    const handleStorage = (e: StorageEvent) => {
      if (e.key === 'user') syncFromStorage()
    }

    window.addEventListener(ROLE_CHANGED_EVENT, handleCustomEvent)
    window.addEventListener('storage', handleStorage)
    return () => {
      window.removeEventListener(ROLE_CHANGED_EVENT, handleCustomEvent)
      window.removeEventListener('storage', handleStorage)
    }
  }, [syncFromStorage])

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
    roleDef: ROLE_DEFINITIONS[user.role] || ROLE_DEFINITIONS.SUPERADMIN,
    switchingRole,
    changeRole
  }
}
