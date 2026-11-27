import { formatDate } from '@/utils/format'

import type { StatusTone } from '@/components/ui/types'

import type {
  IncidentDto,
  IncidentRow,
  IncidentSeverity,
  SurveyorOption,
  SurveyorUserDto,
  TreeOption,
  TreeOptionDto
} from './types'

export const SEVERITY_OPTIONS: { value: IncidentSeverity; label: string }[] = [
  { value: 'low', label: 'Low - Gangguan Ringan' },
  { value: 'medium', label: 'Medium - Butuh Pemeliharaan' },
  { value: 'high', label: 'High - Batang Patah / Sakit Parah' },
  { value: 'critical', label: 'Critical - Pohon Tumbang / Mati' }
]

const SEVERITY_META: Record<IncidentSeverity, { label: string; tone: StatusTone }> = {
  low: { label: 'Low', tone: 'info' },
  medium: { label: 'Medium', tone: 'warning' },
  high: { label: 'High', tone: 'error' },
  critical: { label: 'Critical', tone: 'error' }
}

const TRIAGE_META: Record<string, { label: string; tone: StatusTone }> = {
  REPORTED: { label: 'Laporan Masuk', tone: 'info' },
  INSPECTION_ASSIGNED: { label: 'Inspeksi Ditugaskan', tone: 'warning' },
  RESOLVED: { label: 'Selesai Ditangani', tone: 'success' }
}

const VALID_SEVERITIES: IncidentSeverity[] = ['low', 'medium', 'high', 'critical']

export function normalizeSeverity(value?: string): IncidentSeverity {
  const severity = (value || '').toLowerCase() as IncidentSeverity

  return VALID_SEVERITIES.includes(severity) ? severity : 'medium'
}

export function getSeverityMeta(value?: string) {
  return SEVERITY_META[normalizeSeverity(value)]
}

export function getTriageMeta(status?: string) {
  const normalized = (status || 'REPORTED').toUpperCase()

  return TRIAGE_META[normalized] || { label: normalized, tone: 'neutral' as StatusTone }
}

export function toIncidentRow(incident: IncidentDto): IncidentRow {
  const severity = normalizeSeverity(incident.severity)
  const severityMeta = getSeverityMeta(severity)
  const triageMeta = getTriageMeta(incident.status)

  return {
    id: incident.id,
    ticketCode: `INC-${incident.id.slice(0, 8).toUpperCase()}`,
    treeCode: incident.tree?.treeCode || '-',
    treeId: incident.treeId,
    area: incident.tree?.area?.name || '-',
    reportedBy: incident.reporter?.name
      ? `${incident.reporter.name} (${incident.source || '-'})`
      : incident.source || '-',
    reportedAt: formatDate(incident.createdAt),
    description: incident.description,
    severity,
    severityLabel: severityMeta.label,
    triageStatus: (incident.status || 'REPORTED').toUpperCase(),
    triageLabel: triageMeta.label
  }
}

export function toTreeOption(tree: TreeOptionDto): TreeOption {
  return {
    id: tree.id,
    label: `${tree.treeCode} - ${tree.species?.localName || '-'} (${tree.area?.name || '-'})`
  }
}

export function isActiveSurveyor(user: SurveyorUserDto): boolean {
  return Boolean(
    user.status === 'ACTIVE' &&
      user.memberships?.some(
        membership => membership.status === 'active' && membership.role?.code === 'SURVEYOR'
      )
  )
}

export function toSurveyorOption(user: SurveyorUserDto): SurveyorOption {
  return { id: user.id, name: user.name }
}
