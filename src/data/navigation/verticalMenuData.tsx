// Type Imports
import type { VerticalMenuDataType } from '@/types/menuTypes'

const verticalMenuData = (): VerticalMenuDataType[] => [
  {
    label: 'Dashboard Ringkasan',
    href: '/dashboard',
    icon: 'ri-dashboard-line'
  },
  {
    label: 'Kawasan & WebGIS',
    href: '/dashboard/areas',
    icon: 'ri-map-2-line'
  },
  {
    label: 'Inventaris & Review Pohon',
    href: '/dashboard/trees',
    icon: 'ri-plant-line'
  },
  {
    label: 'Hasil Survei Lapangan',
    href: '/dashboard/surveys',
    icon: 'ri-file-list-3-line'
  },
  {
    label: 'Adopsi & Invoice',
    href: '/dashboard/adoptions',
    icon: 'ri-hand-heart-line'
  },
  {
    label: 'Sertifikat & Karbon',
    href: '/dashboard/carbon-certificates',
    icon: 'ri-award-line'
  },
  {
    label: 'Triage Insiden Pohon',
    href: '/dashboard/incidents',
    icon: 'ri-alarm-warning-line'
  },
  {
    label: 'Jadwal Monitoring',
    href: '/dashboard/calendar',
    icon: 'ri-calendar-line'
  },
  {
    label: 'Pengguna & RBAC',
    href: '/dashboard/users',
    icon: 'ri-user-settings-line'
  },
  {
    label: 'Master Spesies Pohon',
    href: '/dashboard/master/species',
    icon: 'ri-seedling-line'
  },
  {
    label: 'Template Form Survei',
    href: '/dashboard/master/form-templates',
    icon: 'ri-survey-line'
  },
  {
    label: 'Organisasi & Mitra',
    href: '/dashboard/master/organizations',
    icon: 'ri-building-2-line'
  },
  {
    label: 'Kelola Akun & Profil',
    href: '/dashboard/settings/account',
    icon: 'ri-shield-user-line'
  },
  {
    label: 'Kredensial Map & Sistem',
    href: '/dashboard/settings/system',
    icon: 'ri-key-2-line'
  }
]

export default verticalMenuData
