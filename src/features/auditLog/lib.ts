import type { CsvColumn } from '@/utils/csv'

import type {
  AuditEventDto,
  AuditEventRow,
  AuditEventStatus,
  AuditFilters,
  AuditModuleFilterOption,
  AuditStatusPalette
} from './types'

export const AUDIT_MODULE_FILTERS: readonly AuditModuleFilterOption[] = [
  { value: 'ALL', label: 'Semua Modul' },
  { value: 'SPATIAL_GIS', label: 'Spasial & WebGIS' },
  { value: 'SURVEY_SYNC', label: 'Sinkronisasi Survei' },
  { value: 'COMMERCE', label: 'Adopsi & Sertifikat' },
  { value: 'INCIDENT', label: 'Triage Insiden' },
  { value: 'ASSIGNMENT', label: 'Penugasan' },
  { value: 'REGISTRY', label: 'Inventaris Pohon' },
  { value: 'ONBOARDING', label: 'Onboarding' },
  { value: 'RBAC', label: 'Role dan akses' }
]

export const AUDIT_CSV_FILENAME = 'audit-log-kanopi-kita.csv'

export const DEFAULT_AUDIT_FILTERS: AuditFilters = { from: '', to: '', actor: '', module: 'ALL', q: '' }

const columns: CsvColumn<AuditEventRow>[] = [
  { header: 'ID Audit', value: row => row.id },
  { header: 'Waktu', value: row => row.timestamp },
  { header: 'Aktor', value: row => row.actor },
  { header: 'Role', value: row => row.role },
  { header: 'Modul', value: row => row.module },
  { header: 'Aktivitas', value: row => row.action },
  { header: 'Target', value: row => row.target },
  { header: 'Status', value: row => row.status }
]

export const AUDIT_CSV_COLUMNS = columns.map(column => ({
  ...column,
  value: (row: AuditEventRow) => {
    const value = column.value(row)

    return typeof value === 'string' && /^\s*[=+@-]/.test(value) && value !== '—' ? `'${value}` : value
  }
}))

const AUDIT_STATUS_PALETTES: Record<AuditEventStatus, AuditStatusPalette> = {
  SUCCESS: { dot: '#21865B', chipBackground: '#E7F3EC', chipColor: '#21865B' },
  WARNING: { dot: '#D99A25', chipBackground: '#FEF6E6', chipColor: '#D99A25' },
  CRITICAL: { dot: '#D94B4B', chipBackground: '#FDECEC', chipColor: '#D94B4B' }
}

export function getAuditStatusPalette(status: AuditEventStatus): AuditStatusPalette {
  return AUDIT_STATUS_PALETTES[status] ?? AUDIT_STATUS_PALETTES.SUCCESS
}

/**
 * Format the API timestamp the same way the legacy page did.
 * Invalid values fall back to a dash instead of "Invalid Date".
 */
export function formatAuditTimestamp(value: string): string {
  const date = new Date(value)

  return Number.isNaN(date.getTime()) ? '-' : date.toLocaleString('id-ID')
}

export function toAuditEventRow(event: AuditEventDto): AuditEventRow {
  return { ...event, timestamp: formatAuditTimestamp(event.timestamp) }
}

export function toAuditQuery({ from, to, actor, module, q }: AuditFilters) {
  const end = to ? new Date(`${to}T00:00:00`) : undefined

  if (end) end.setDate(end.getDate() + 1)

  return {
    from: from ? new Date(`${from}T00:00:00`).toISOString() : undefined,
    to: end?.toISOString(),
    actor: actor.trim() || undefined,
    module: module === 'ALL' ? undefined : module,
    q: q.trim() || undefined
  }
}
