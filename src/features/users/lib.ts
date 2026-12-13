import type { CsvColumn } from '@/utils/csv'
import { formatDate } from '@/utils/format'

import type { StatusTone } from '@/components/ui/types'

import type { UserDto, UserRoleMeta, UserRow } from './types'

const ROLE_META: Record<string, UserRoleMeta> = {
  SUPERADMIN: { label: 'Super Admin', tone: 'error' },
  ADMIN: { label: 'Admin Organisasi', tone: 'success' },
  AREA_OWNER: { label: 'Pengelola Lahan', tone: 'info' },
  SURVEYOR: { label: 'Surveyor', tone: 'warning' },
  ADOPTER: { label: 'Adopter', tone: 'success' },
  USER: { label: 'Akun Umum', tone: 'neutral' }
}

const UNKNOWN_ROLE: UserRoleMeta = { label: 'Belum ada peran', tone: 'neutral' }

const VERIFICATION_LABELS: Record<string, string> = {
  VERIFIED: 'Terverifikasi',
  REJECTED: 'Ditolak',
  PENDING: 'Menunggu Persetujuan'
}

const VERIFICATION_TONES: Record<string, StatusTone> = {
  VERIFIED: 'success',
  REJECTED: 'error',
  PENDING: 'warning'
}

export const USER_CSV_COLUMNS: CsvColumn<UserRow>[] = [
  { header: 'Kode', value: row => row.code },
  { header: 'Nama', value: row => row.name },
  { header: 'Email', value: row => row.email },
  { header: 'Peran', value: row => row.role },
  { header: 'Organisasi', value: row => row.organization },
  { header: 'Status Verifikasi', value: row => row.verificationStatus },
  { header: 'Tanggal Bergabung', value: row => row.joinedAt }
]

export function getRoleMeta(roleCode?: string): UserRoleMeta {
  if (!roleCode) return UNKNOWN_ROLE

  return ROLE_META[roleCode] || { label: roleCode, tone: 'neutral' }
}

export function getVerificationLabel(status?: string): string {
  return VERIFICATION_LABELS[status || 'PENDING'] || 'Menunggu Persetujuan'
}

export function getVerificationTone(status?: string): StatusTone {
  return VERIFICATION_TONES[status || 'PENDING'] || 'warning'
}

export function toUserRow(user: UserDto): UserRow {
  const membership = user.memberships?.find(item => item.status === 'active') || user.memberships?.[0]

  return {
    id: user.id,
    code: `USR-${user.id.slice(0, 8)}`,
    name: user.name,
    email: user.email,
    phone: user.phone || '',
    role: membership?.role?.code || '',
    organization: membership?.organization?.name || '-',
    organizationId: membership?.organization?.id || null,
    verificationStatus: user.platformVerification || 'PENDING',
    joinedAt: formatDate(user.createdAt)
  }
}
