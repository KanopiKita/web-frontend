import type { KanopiRoleCode } from '@/libs/rbacConfig'

import type {
  DashboardAggregates,
  DashboardHealthItem,
  DashboardKpi,
  DashboardKpiDefinition,
  DashboardPendingReviewRow,
  DashboardQuickAction,
  DashboardReviewStatus,
  DashboardReviewStatusMeta,
  DashboardTree
} from './types'

const EMPTY_VALUE = '—'

const KPI_DEFINITIONS: DashboardKpiDefinition[] = [
  {
    key: 'totalAreas',
    title: 'Kawasan Konservasi',
    subtitle: 'Sesuai cakupan akses akun',
    icon: 'ri-map-pin-2-fill',
    iconBg: '#E7F3EC',
    iconColor: '#176B4D'
  },
  {
    key: 'totalTrees',
    title: 'Pohon Terdaftar',
    subtitle: 'Jumlah pohon tersimpan',
    icon: 'ri-plant-fill',
    iconBg: '#E7F3EC',
    iconColor: '#21865B'
  },
  {
    key: 'adoptedTrees',
    title: 'Pohon Teradopsi',
    subtitle: 'Status adopsi aktual',
    icon: 'ri-hand-heart-fill',
    iconBg: '#FEF6E6',
    iconColor: '#D99A25'
  },
  {
    key: 'pendingReviews',
    title: 'Menunggu Review Survei',
    subtitle: 'Submisi yang belum diputuskan',
    icon: 'ri-survey-line',
    iconBg: '#E8F2FA',
    iconColor: '#3478C0'
  }
]

export const DASHBOARD_REVIEW_STATUS_META: Record<DashboardReviewStatus, DashboardReviewStatusMeta> = {
  PENDING_REVIEW: { label: 'Menunggu Review', bgcolor: '#FEF6E6', color: '#D99A25' },
  NEEDS_INSPECTION: { label: 'Butuh Inspeksi', bgcolor: '#FDECEC', color: '#D94B4B' },
  ELIGIBLE_ADOPTION: { label: 'Siap Diadopsi', bgcolor: '#E7F3EC', color: '#21865B' },
  VERIFIED: { label: 'Siap Diadopsi', bgcolor: '#E7F3EC', color: '#21865B' },
  ADOPTED: { label: 'Sudah Diadopsi', bgcolor: '#E8F2FA', color: '#3478C0' },
  RESERVED: { label: 'Dipesan', bgcolor: '#FEF6E6', color: '#D99A25' }
}

export function getDashboardKpis(counts?: DashboardAggregates | null): DashboardKpi[] {
  return KPI_DEFINITIONS.map(({ key, ...definition }) => ({
    ...definition,
    key,
    value: counts?.[key] ?? EMPTY_VALUE
  }))
}

export function formatDashboardDate(value?: string | null): string {
  return value ? new Date(value).toLocaleDateString('id-ID') : EMPTY_VALUE
}

export function toPendingReviewRows(trees: DashboardTree[], limit = 5): DashboardPendingReviewRow[] {
  return trees
    .filter(tree => tree.verificationStatus === 'PENDING')
    .slice(0, limit)
    .map(tree => ({
      id: tree.treeCode || tree.id,
      speciesLocal: tree.species?.localName || EMPTY_VALUE,
      speciesLatin: tree.species?.scientificName || EMPTY_VALUE,
      area: tree.area?.name || EMPTY_VALUE,
      surveyor: EMPTY_VALUE,
      date: formatDashboardDate(tree.createdAt),
      status: 'PENDING_REVIEW',
      dbh: EMPTY_VALUE
    }))
}

export function getHealthDistribution(counts?: DashboardAggregates | null): DashboardHealthItem[] {
  const totalTrees = counts?.totalTrees

  return (counts?.health ?? []).map(item => {
    const percent = totalTrees ? (item.count / totalTrees) * 100 : 0

    return {
      status: item.status,
      count: item.count,
      percent,
      percentLabel: percent.toFixed(1)
    }
  })
}

export function getDashboardQuickActions(role: KanopiRoleCode): DashboardQuickAction[] {
  const adminScope = role === 'SUPERADMIN' || role === 'AREA_OWNER'
  const actions: DashboardQuickAction[] = [
    {
      key: 'areas',
      href: '/dashboard/areas',
      icon: 'ri-map-2-line',
      label:
        role === 'ADOPTER'
          ? 'Eksplorasi Peta Kawasan Konservasi'
          : 'Peta Kawasan & Batas Polygon WebGIS',
      color: 'text.primary'
    },
    {
      key: 'trees',
      href: '/dashboard/trees',
      icon: 'ri-plant-line',
      label: adminScope ? 'Review & Verifikasi Inventaris Pohon' : 'Lihat Daftar Pohon Terdaftar',
      color: 'text.primary'
    }
  ]

  if (adminScope || role === 'SURVEYOR') {
    actions.push({
      key: 'surveys',
      href: '/dashboard/surveys',
      icon: 'ri-kanban-view',
      label: role === 'SURVEYOR' ? 'Pantau Status Submisi Survei' : 'Verifikasi Batch Survei (Kanban)',
      color: 'text.primary'
    })
  }

  if (adminScope || role === 'ADOPTER') {
    actions.push({
      key: 'adoptions',
      href: '/dashboard/adoptions',
      icon: 'ri-hand-heart-line',
      label: role === 'ADOPTER' ? 'Pilih Paket & Order Adopsi Pohon' : 'Kelola Paket & Rekonsiliasi Adopsi',
      color: '#176B4D'
    })
  }

  actions.push({
    key: 'incidents',
    href: '/dashboard/incidents',
    icon: 'ri-alarm-warning-line',
    label: role === 'SURVEYOR' ? 'Laporkan Insiden Pohon Baru' : 'Triage & Pantauan Insiden Pohon',
    color: '#D94B4B'
  })

  if (role === 'SUPERADMIN') {
    actions.push({
      key: 'system-settings',
      href: '/dashboard/settings/system',
      icon: 'ri-key-2-line',
      label: 'Kredensial Mapbox & Pengaturan Sistem',
      color: '#176B4D'
    })
  }

  return actions
}
