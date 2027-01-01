import { formatDate } from '@/utils/format'

import type { CsvColumn } from '@/utils/csv'

import type {
  AssignmentDto,
  CalendarPriorityOption,
  CalendarSurveyorOption,
  CalendarTaskTypeOption,
  CalendarUserDto,
  ScheduleAssignment
} from './types'

const TASK_TITLES: Record<string, string> = {
  monitoring: 'Monitoring Rutin Kuartal IV — Pertumbuhan Pohon',
  tree_inspection: 'Inspeksi Kesehatan & Evaluasi Insiden Pohon',
  tree_registration: 'Inventarisasi & Registrasi Pohon Baru Lapangan'
}

export const TASK_TYPE_OPTIONS: CalendarTaskTypeOption[] = [
  { value: 'monitoring', label: 'Monitoring Berkala (Pertumbuhan & Biomassa)' },
  { value: 'tree_inspection', label: 'Inspeksi Kesehatan & Triage Pohon' },
  { value: 'tree_registration', label: 'Registrasi & Tagging Pohon Baru' }
]

export const PRIORITY_OPTIONS: CalendarPriorityOption[] = [
  { value: 'LOW', label: 'LOW — Rutin' },
  { value: 'MEDIUM', label: 'MEDIUM — Standar Operasional' },
  { value: 'HIGH', label: 'HIGH — Penting' },
  { value: 'URGENT', label: 'URGENT — Darurat Insiden' }
]

export const SCHEDULE_CSV_COLUMNS: CsvColumn<ScheduleAssignment>[] = [
  { header: 'Kode Penugasan', value: item => item.code },
  { header: 'Jenis Tugas', value: item => item.title },
  { header: 'Kawasan', value: item => item.area },
  { header: 'Surveyor', value: item => item.surveyor },
  { header: 'Tenggat Waktu', value: item => item.date },
  { header: 'Prioritas', value: item => item.priority },
  { header: 'Status', value: item => item.status },
  { header: 'Laporan Masuk', value: item => item.submissionsCount }
]

export function isActiveSurveyor(user: CalendarUserDto): boolean {
  return Boolean(
    user.status === 'ACTIVE' &&
      user.memberships?.some(
        membership => membership.status === 'active' && membership.role?.code === 'SURVEYOR'
      )
  )
}

export function toSurveyorOption(user: CalendarUserDto): CalendarSurveyorOption {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    orgIds: (user.memberships ?? [])
      .filter(membership => membership.status === 'active' && membership.role?.code === 'SURVEYOR')
      .map(membership => membership.orgId || '')
      .filter(Boolean)
  }
}

export function toScheduleAssignment(assignment: AssignmentDto): ScheduleAssignment {
  const taskType = assignment.type || ''

  return {
    id: assignment.id,
    code: assignment.code || '-',
    date: formatDate(assignment.dueAt),
    title: TASK_TITLES[taskType] || (taskType ? `Penugasan Lapangan (${taskType})` : 'Penugasan Lapangan'),
    taskType,
    area: assignment.area?.name || '-',
    surveyor: assignment.assignee?.name || '-',
    status: assignment.status || '-',
    priority: assignment.priority || '-',
    submissionsCount: assignment._count?.submissions ?? 0
  }
}
