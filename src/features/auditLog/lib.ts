import type { CsvColumn } from '@/utils/csv'

import type {
  AuditEventDto,
  AuditEventRow,
  AuditEventStatus,
  AuditModuleFilter,
  AuditModuleFilterOption,
  AuditStatusPalette
} from './types'

export const AUDIT_MODULE_FILTERS: readonly AuditModuleFilterOption[] = [
  { value: 'ALL', label: 'Semua Modul' },
  { value: 'SPATIAL_GIS', label: 'Spasial & WebGIS' },
  { value: 'SURVEY_SYNC', label: 'Sinkronisasi Survei' },
  { value: 'COMMERCE', label: 'Adopsi & Sertifikat' },
  { value: 'INCIDENT', label: 'Triage Insiden' },
  { value: 'REGISTRY', label: 'Inventaris Pohon' }
]

export const AUDIT_CSV_FILENAME = 'audit-log-kanopi-kita.csv'

export const AUDIT_CSV_COLUMNS: CsvColumn<AuditEventRow>[] = [
  { header: 'ID Audit', value: row => row.id },
  { header: 'Waktu', value: row => row.timestamp },
  { header: 'Aktor', value: row => row.actor },
  { header: 'Role', value: row => row.role },
  { header: 'Modul', value: row => row.module },
  { header: 'Aktivitas', value: row => row.action },
  { header: 'Target', value: row => row.target },
  { header: 'Status', value: row => row.status }
]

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

export function filterAuditEvents(
  events: AuditEventRow[],
  moduleFilter: AuditModuleFilter
): AuditEventRow[] {
  if (moduleFilter === 'ALL') return events

  return events.filter(event => event.module === moduleFilter)
}
