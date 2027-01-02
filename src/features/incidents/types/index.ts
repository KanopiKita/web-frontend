import type { FormEventHandler } from 'react'

import type { UseFormReturn } from 'react-hook-form'

export type IncidentSeverity = 'low' | 'medium' | 'high' | 'critical'

export interface IncidentTreeDto {
  treeCode?: string
  area?: { name?: string }
}

export interface IncidentReporterDto {
  name?: string
}

export interface IncidentDto {
  id: string
  treeId: string
  tree?: IncidentTreeDto
  reporter?: IncidentReporterDto
  source?: string
  description: string
  severity?: string
  status?: string
  createdAt?: string
}

export interface TreeOptionDto {
  id: string
  treeCode: string
  species?: { localName?: string }
  area?: { name?: string }
}

export interface IncidentRow {
  id: string
  ticketCode: string
  treeCode: string
  treeId: string
  area: string
  reportedBy: string
  reportedAt: string
  description: string
  severity: IncidentSeverity
  severityLabel: string
  triageStatus: string
  triageLabel: string
}

export interface TreeOption {
  id: string
  label: string
}

export interface SurveyorOption {
  id: string
  name: string
}

export interface IncidentDetail {
  id: string
  status: string
  resolutionNotes: string | null
  resolvedAt: string | null
  resolvedBy: { name: string } | null
  surveyors: SurveyorOption[]
  history: { id: string; status: string; actor: string | null; createdAt: string }[]
  inspection: {
    code: string
    status: string
    assignee: { name: string }
    requiredPhotos: number
    submission: {
      id: string
      status: string
      submittedAt: string
      payload: unknown
      author: { name: string }
      evidence: { id: string; capturedAt: string; lat: number; lon: number; accuracyM: number }[]
    } | null
  } | null
}

export type TriageIncidentInput =
  | { status: 'INSPECTION_ASSIGNED'; assignee_id: string }
  | { status: 'RESOLVED'; resolution_notes: string; submission_id?: string }

export interface CreateIncidentFormValues {
  treeId: string
  severity: IncidentSeverity
  description: string
}

export interface IncidentFeedbackState {
  type: 'success' | 'error'
  message: string
}

export interface IncidentsTableProps {
  rows: IncidentRow[]
  loading: boolean
  error: string | null
  onTriage: (row: IncidentRow) => void
}

export interface CreateIncidentDialogProps {
  open: boolean
  onClose: () => void
  form: UseFormReturn<CreateIncidentFormValues>
  treeOptions: TreeOption[]
  treeError: string | null
  onSubmit: FormEventHandler<HTMLFormElement>
  isPending: boolean
}

export interface TriageIncidentDialogProps {
  incident: IncidentRow | null
  onClose: () => void
  onTriage: (input: TriageIncidentInput) => void
  isPending: boolean
  error: string | null
}

export interface IncidentsPageController {
  rows: IncidentRow[]
  loading: boolean
  error: string | null
  feedback: IncidentFeedbackState | null
  createOpen: boolean
  createForm: UseFormReturn<CreateIncidentFormValues>
  treeOptions: TreeOption[]
  treeError: string | null
  selectedIncident: IncidentRow | null
  triageError: string | null
  isCreating: boolean
  isTriaging: boolean
  openCreate: () => void
  closeCreate: () => void
  submitCreate: FormEventHandler<HTMLFormElement>
  openTriage: (row: IncidentRow) => void
  closeTriage: () => void
  triage: (input: TriageIncidentInput) => void
  clearFeedback: () => void
}
