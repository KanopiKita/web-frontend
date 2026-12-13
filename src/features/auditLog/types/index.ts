/** Severity status reported for an audit event. */
export type AuditEventStatus = 'SUCCESS' | 'WARNING' | 'CRITICAL'

/** Audit event returned by `GET /admin/audit-log`. */
export interface AuditEventDto {
  id: string
  timestamp: string
  actor: string
  role: string
  module: string
  action: string
  target: string
  status: AuditEventStatus
}

/** Audit event with a locale-formatted timestamp for display. */
export interface AuditEventRow {
  id: string
  timestamp: string
  actor: string
  role: string
  module: string
  action: string
  target: string
  status: AuditEventStatus
}

/** Module filter values accepted by the audit log page. */
export type AuditModuleFilter =
  | 'ALL'
  | 'SPATIAL_GIS'
  | 'SURVEY_SYNC'
  | 'COMMERCE'
  | 'INCIDENT'
  | 'REGISTRY'

export interface AuditModuleFilterOption {
  value: AuditModuleFilter
  label: string
}

/** Color palette used for the timeline dot and status chip. */
export interface AuditStatusPalette {
  dot: string
  chipBackground: string
  chipColor: string
}

export interface ActivityTimelineProps {
  events: AuditEventRow[]
}

export interface AuditLogTableProps {
  events: AuditEventRow[]
  loading: boolean
}

export interface AuditLogPageController {
  events: AuditEventRow[]
  filteredEvents: AuditEventRow[]
  loading: boolean
  error: string | null
  moduleFilter: AuditModuleFilter
  setModuleFilter: (value: AuditModuleFilter) => void
  exportCsv: () => void
}
