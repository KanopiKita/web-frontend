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

export interface SurveyorMembershipDto {
  status?: string
  role?: { code?: string }
}

export interface SurveyorUserDto {
  id: string
  name: string
  status?: string
  memberships?: SurveyorMembershipDto[]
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
  surveyors: SurveyorOption[]
  assigneeId: string
  onAssigneeChange: (assigneeId: string) => void
  onClose: () => void
  onTriage: (status: 'INSPECTION_ASSIGNED' | 'RESOLVED') => void
  isPending: boolean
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
  surveyors: SurveyorOption[]
  assigneeId: string
  isCreating: boolean
  isTriaging: boolean
  openCreate: () => void
  closeCreate: () => void
  submitCreate: FormEventHandler<HTMLFormElement>
  openTriage: (row: IncidentRow) => void
  closeTriage: () => void
  changeAssignee: (assigneeId: string) => void
  triage: (status: 'INSPECTION_ASSIGNED' | 'RESOLVED') => void
  clearFeedback: () => void
}
