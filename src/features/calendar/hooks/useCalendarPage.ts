'use client'

import { useEffect, useMemo, useState } from 'react'

import { zodResolver } from '@hookform/resolvers/zod'
import { useQuery } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'

import { useCan } from '@/features/access/hooks/useAccess'
import { useActiveRole } from '@/libs/rbacConfig'
import { downloadCsv } from '@/utils/csv'

import { calendarApi } from '../api'
import { calendarError } from '../errors'
import { SCHEDULE_CSV_COLUMNS, toScheduleAssignment } from '../lib'
import { createScheduleSchema } from '../schemas'
import { useCalendar } from './useCalendar'
import type {
  CalendarAreaOption,
  CalendarFeedbackState,
  CreateScheduleFormValues,
  ScheduleAssignment
} from '../types'

export function useCalendarPage() {
  const { roleDef } = useActiveRole()
  const can = useCan()

  const {
    assignmentsQuery,
    areasQuery,
    surveyorsQuery,
    createAssignment,
    cancelAssignment,
    startAssignment
  } = useCalendar()

  const [openModal, setOpenModal] = useState(false)
  const [selectedItem, setSelectedItem] = useState<ScheduleAssignment | null>(null)
  const [feedback, setFeedback] = useState<CalendarFeedbackState | null>(null)
  const [cancelling, setCancelling] = useState(false)

  const form = useForm<CreateScheduleFormValues>({
    resolver: zodResolver(createScheduleSchema),
    defaultValues: {
      taskType: 'monitoring',
      areaId: '',
      assigneeId: '',
      priority: 'MEDIUM',
      dueDate: '',
      templateId: '',
      targetTreeId: ''
    }
  })

  const selectedTaskType = form.watch('taskType')
  const selectedAreaId = form.watch('areaId')

  const templatesQuery = useQuery({
    queryKey: ['calendar', 'templates'],
    queryFn: calendarApi.listTemplates,
    staleTime: 60_000
  })

  const treesQuery = useQuery({
    queryKey: ['calendar', 'trees', selectedAreaId],
    queryFn: () => calendarApi.listTreesByArea(selectedAreaId),
    enabled: Boolean(selectedAreaId),
    staleTime: 60_000
  })

  const scheduleItems = useMemo(
    () => (assignmentsQuery.data ?? []).map(toScheduleAssignment),
    [assignmentsQuery.data]
  )

  const areaOptions = useMemo<CalendarAreaOption[]>(
    () =>
      (areasQuery.data ?? []).map(area => ({
        id: area.id,
        name: area.name,
        ownerOrgId: area.ownerOrgId || area.owner_org_id
      })),
    [areasQuery.data]
  )

  const allSurveyors = useMemo(() => surveyorsQuery.data ?? [], [surveyorsQuery.data])
  const selectedArea = useMemo(
    () => areaOptions.find(area => area.id === selectedAreaId),
    [areaOptions, selectedAreaId]
  )
  const orgSurveyors = useMemo(
    () =>
      selectedArea?.ownerOrgId
        ? allSurveyors.filter(surveyor => surveyor.orgIds.includes(selectedArea.ownerOrgId!))
        : allSurveyors,
    [allSurveyors, selectedArea]
  )
  const surveyorOptions = orgSurveyors.length > 0 ? orgSurveyors : allSurveyors
  const surveyorHint =
    selectedArea?.ownerOrgId && orgSurveyors.length === 0 && allSurveyors.length > 0
      ? 'Belum ada surveyor anggota organisasi kawasan ini. Surveyor terpilih akan ditautkan otomatis ke organisasi kawasan saat penugasan disimpan.'
      : null

  const templateOptions = useMemo(
    () =>
      (templatesQuery.data ?? []).filter(template => template.taskType === selectedTaskType),
    [templatesQuery.data, selectedTaskType]
  )

  const targetTreeOptions = useMemo(() => treesQuery.data ?? [], [treesQuery.data])

  // Default the form selects to the first available option without overriding user choices.
  useEffect(() => {
    const firstArea = areaOptions[0]

    if (firstArea && !form.getValues('areaId')) form.setValue('areaId', firstArea.id)
  }, [areaOptions, form])

  useEffect(() => {
    const firstSurveyor = surveyorOptions[0]

    if (firstSurveyor && !form.getValues('assigneeId')) form.setValue('assigneeId', firstSurveyor.id)
  }, [surveyorOptions, form])

  useEffect(() => {
    const current = form.getValues('templateId')

    if (current && !templateOptions.some(option => option.id === current)) {
      form.setValue('templateId', '')
    }
  }, [templateOptions, form])

  useEffect(() => {
    form.setValue('targetTreeId', '')
  }, [selectedAreaId, form])

  const loadError = assignmentsQuery.error ?? areasQuery.error ?? surveyorsQuery.error
  const loadErrorMessage = loadError ? calendarError(loadError, 'Gagal memuat penugasan.') : null

  useEffect(() => {
    if (!loadErrorMessage) return

    setFeedback({ type: 'error', message: loadErrorMessage })
  }, [loadErrorMessage])

  const loading = assignmentsQuery.isPending || areasQuery.isPending || surveyorsQuery.isPending

  const openCreate = () => {
    form.clearErrors()
    setOpenModal(true)
  }

  const closeCreate = () => setOpenModal(false)

  const submitCreate = form.handleSubmit(async values => {
    try {
      const isoDate = new Date(`${values.dueDate}T09:00:00.000Z`).toISOString()

      await createAssignment.mutateAsync({
        type: values.taskType,
        area_id: values.areaId,
        assignee_id: values.assigneeId,
        priority: values.priority,
        due_at: isoDate,
        ...(values.templateId ? { template_id: values.templateId } : {}),
        ...(values.targetTreeId ? { target_tree_ids: [values.targetTreeId] } : {})
      })

      setOpenModal(false)
      setFeedback({ type: 'success', message: 'Jadwal penugasan surveyor baru berhasil dibuat!' })
    } catch (submitError) {
      setFeedback({
        type: 'error',
        message: calendarError(submitError, 'Gagal membuat penugasan baru.')
      })
    }
  })

  const cancel = async (item: ScheduleAssignment, reason: string) => {
    setCancelling(true)
    try {
      await cancelAssignment.mutateAsync({ id: item.id, reason })
      setFeedback({ type: 'success', message: `Penugasan ${item.code} berhasil dibatalkan.` })
      setSelectedItem(null)
    } catch (submitError) {
      setFeedback({
        type: 'error',
        message: calendarError(submitError, 'Gagal membatalkan penugasan.')
      })
    } finally {
      setCancelling(false)
    }
  }

  const start = async (item: ScheduleAssignment) => {
    try {
      await startAssignment.mutateAsync(item.id)
      setFeedback({
        type: 'success',
        message: `Tugas ${item.code} berhasil dimulai (IN_PROGRESS)!`
      })
      setSelectedItem(null)
    } catch (submitError) {
      setFeedback({
        type: 'error',
        message: calendarError(submitError, 'Gagal memulai penugasan.')
      })
    }
  }

  const exportCsv = () => {
    downloadCsv('jadwal-penugasan-survei.csv', scheduleItems, SCHEDULE_CSV_COLUMNS)
  }

  return {
    scheduleItems,
    areaOptions,
    surveyorOptions,
    surveyorHint,
    templateOptions,
    targetTreeOptions,
    loading,
    loadErrorMessage,
    openModal,
    selectedItem,
    feedback,
    form,
    canCreate: can('assignments.create'),
    canStart: can('assignments.update'),
    canCancel: can('assignments.cancel'),
    cancelling,
    roleLabel: roleDef.shortLabel,
    roleColor: roleDef.color,
    roleBgColor: roleDef.bgColor,
    isSubmitting: createAssignment.isPending,
    openCreate,
    closeCreate,
    openDetail: (item: ScheduleAssignment) => setSelectedItem(item),
    closeDetail: () => setSelectedItem(null),
    submitCreate,
    start,
    cancel,
    exportCsv,
    clearFeedback: () => setFeedback(null)
  }
}
