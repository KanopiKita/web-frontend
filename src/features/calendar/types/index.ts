import type { FormEventHandler } from 'react'

import type { UseFormReturn } from 'react-hook-form'

export type CalendarTaskType = 'monitoring' | 'tree_inspection' | 'tree_registration'

export type CalendarPriority = 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT'

export interface AssignmentDto {
  id: string
  code?: string | null
  type?: string | null
  dueAt?: string | null
  status?: string | null
  priority?: string | null
  area?: { id: string; name: string } | null
  assignee?: { id: string; name: string; email?: string } | null
  _count?: { targets?: number; submissions?: number } | null
}

export interface CalendarAreaDto {
  id: string
  name: string
  ownerOrgId?: string
  owner_org_id?: string
}

export interface CalendarMembershipDto {
  status?: string
  orgId?: string
  role?: { code?: string }
}

export interface CalendarTemplateOption {
  id: string
  taskType: string
  version: number
  status?: string
}

export interface CalendarTreeOption {
  id: string
  treeCode: string
  species?: string
}

export interface CalendarUserDto {
  id: string
  name: string
  email: string
  status?: string
  memberships?: CalendarMembershipDto[]
}

export interface CalendarAreaOption {
  id: string
  name: string
  ownerOrgId?: string
}

export interface CalendarSurveyorOption {
  id: string
  name: string
  email: string
  orgIds: string[]
}

export interface ScheduleAssignment {
  id: string
  code: string
  date: string
  title: string
  taskType: string
  area: string
  surveyor: string
  status: string
  priority: string
  submissionsCount: number
}

export interface CreateAssignmentInput {
  type: string
  area_id: string
  assignee_id: string
  priority?: CalendarPriority
  due_at?: string
  template_id?: string
  target_tree_ids?: string[]
}

export interface CreateScheduleFormValues {
  taskType: CalendarTaskType
  areaId: string
  assigneeId: string
  priority: CalendarPriority
  dueDate: string
  templateId?: string
  targetTreeId?: string
}

export interface CalendarFeedbackState {
  type: 'success' | 'error'
  message: string
}

export interface CalendarTaskTypeOption {
  value: CalendarTaskType
  label: string
}

export interface CalendarPriorityOption {
  value: CalendarPriority
  label: string
}

export interface CalendarHeaderProps {
  activeCount: number
  canCreate: boolean
  roleLabel: string
  roleColor: string
  roleBgColor: string
  onCreate: () => void
  onExport: () => void
}

export interface ScheduleCardProps {
  item: ScheduleAssignment
  onOpenDetail: (item: ScheduleAssignment) => void
}

export interface CreateScheduleDialogProps {
  open: boolean
  onClose: () => void
  form: UseFormReturn<CreateScheduleFormValues>
  areaOptions: CalendarAreaOption[]
  surveyorOptions: CalendarSurveyorOption[]
  templateOptions: CalendarTemplateOption[]
  targetTreeOptions: CalendarTreeOption[]
  surveyorHint?: string | null
  onSubmit: FormEventHandler<HTMLFormElement>
  isPending: boolean
}

export interface ScheduleDetailDialogProps {
  item: ScheduleAssignment | null
  canStart: boolean
  canCancel: boolean
  onClose: () => void
  onStart: (item: ScheduleAssignment) => void
  onCancel: (item: ScheduleAssignment, reason: string) => void
}
