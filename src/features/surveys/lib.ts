import { formatDate } from '@/utils/format'

import type {
  SurveyIncidentDto,
  SurveyIncidentItem,
  SurveySubmissionDto,
  SurveySubmissionItem
} from './types'

function asRecord(value: unknown): Record<string, unknown> | null {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return null

  return value as Record<string, unknown>
}

export function readString(value: unknown): string | undefined {
  return typeof value === 'string' && value.trim() !== '' ? value : undefined
}

export function readNumber(value: unknown): number | undefined {
  if (typeof value === 'number' && Number.isFinite(value)) return value

  if (typeof value === 'string' && value.trim() !== '') {
    const parsed = Number(value)

    return Number.isFinite(parsed) ? parsed : undefined
  }

  return undefined
}

export function isPendingReviewStatus(status: string): boolean {
  return status === 'UNDER_REVIEW' || status === 'SUBMITTED'
}

export function isRevisionStatus(status: string): boolean {
  return status === 'REVISION_REQUIRED'
}

export function isApprovedStatus(status: string): boolean {
  return status === 'APPROVED'
}

function formatPayloadValue(value: unknown): string {
  if (value === null || value === undefined || value === '') return '-'
  if (typeof value === 'boolean') return value ? 'Ya' : 'Tidak'
  if (typeof value === 'object') return JSON.stringify(value)
  return String(value)
}

export function toSurveySubmissionItem(submission: SurveySubmissionDto): SurveySubmissionItem {
  const payload = asRecord(submission.payload)
  const evidence = (submission.evidence ?? []).map(item => ({
    id: item.id,
    mime: item.mime ?? 'image/jpeg',
    bytes: item.bytes ?? null,
    capturedAt: item.capturedAt ? formatDate(item.capturedAt) : '-',
    lat: item.lat ?? null,
    lon: item.lon ?? null,
    accuracyM: item.accuracyM ?? null,
    uploadState: item.uploadState ?? '-'
  }))
  const reviews = (submission.reviews ?? []).map(item => ({
    id: item.id,
    decision: item.decision ?? '-',
    notes: item.notes ?? null,
    reviewer: item.reviewer?.name ?? '-',
    createdAt: item.createdAt ? formatDate(item.createdAt) : '-'
  }))

  return {
    id: submission.id,
    batchId: readString(payload?.batch_code) ?? submission.id,
    assignmentCode: submission.assignment?.code ?? '-',
    taskType: submission.taskType ?? '-',
    area: submission.assignment?.area?.name ?? '-',
    surveyor: submission.author?.name ?? '-',
    totalTreesSubmitted: readNumber(payload?.total_trees) ?? null,
    treeCode: readString(payload?.tree_code) ?? '-',
    date: submission.submittedAt ? formatDate(submission.submittedAt) : '-',
    reviewStatus: submission.status ?? '',
    notes: readString(payload?.notes) ?? '-',
    diameterCm: readNumber(payload?.diameter_cm),
    heightM: readNumber(payload?.height_m),
    payloadFields: Object.entries(payload ?? {}).map(([key, value]) => ({
      key,
      value: formatPayloadValue(value)
    })),
    evidence,
    reviews,
    submittedAt: submission.submittedAt
  }
}

export function toSurveyIncidentItem(incident: SurveyIncidentDto): SurveyIncidentItem {
  return {
    id: incident.id,
    ticketCode: `INC-${incident.id.slice(0, 8).toUpperCase()}`,
    treeCode: incident.tree?.treeCode ?? '-',
    severityLabel: incident.severity ? incident.severity.toUpperCase() : '-',
    description: incident.description
  }
}
