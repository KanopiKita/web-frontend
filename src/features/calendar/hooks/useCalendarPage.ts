'use client'

import { useEffect, useMemo, useState } from 'react'

import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'

import { useActiveRole } from '@/libs/rbacConfig'
import { downloadCsv } from '@/utils/csv'

import { calendarError } from '../errors'
import { SCHEDULE_CSV_COLUMNS, toScheduleAssignment } from '../lib'
import { createScheduleSchema } from '../schemas'
import { useCalendar } from './useCalendar'
import type { CalendarAreaOption, CalendarFeedbackState, CreateScheduleFormValues, ScheduleAssignment } from '../types'

export function useCalendarPage() {
  const { role, roleDef } = useActiveRole()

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

  const form = useForm<CreateScheduleFormValues>({
    resolver: zodResolver(createScheduleSchema),
    defaultValues: {
      taskType: 'monitoring',
      areaId: '',
      assigneeId: '',
      priority: 'MEDIUM',
      dueDate: ''
    }
  })

  const scheduleItems = useMemo(
    () => (assignmentsQuery.data ?? []).map(toScheduleAssignment),
    [assignmentsQuery.data]
  )

  const areaOptions = useMemo<CalendarAreaOption[]>(
    () => (areasQuery.data ?? []).map(area => ({ id: area.id, name: area.name })),
    [areasQuery.data]
  )

  const surveyorOptions = useMemo(() => surveyorsQuery.data ?? [], [surveyorsQuery.data])

  // Default the form selects to the first available option without overriding user choices.
  useEffect(() => {
    const firstArea = areaOptions[0]

    if (firstArea && !form.getValues('areaId')) form.setValue('areaId', firstArea.id)
  }, [areaOptions, form])

  useEffect(() => {
    const firstSurveyor = surveyorOptions[0]

    if (firstSurveyor && !form.getValues('assigneeId')) form.setValue('assigneeId', firstSurveyor.id)
  }, [surveyorOptions, form])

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
        due_at: isoDate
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

  const cancel = async (item: ScheduleAssignment) => {
    try {
      await cancelAssignment.mutateAsync({
        id: item.id,
        reason: 'Dibatalkan melalui jadwal backoffice'
      })
      setFeedback({ type: 'success', message: `Penugasan ${item.code} berhasil dibatalkan.` })
      setSelectedItem(null)
    } catch (submitError) {
      setFeedback({
        type: 'error',
        message: calendarError(submitError, 'Gagal membatalkan penugasan.')
      })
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
    loading,
    loadErrorMessage,
    openModal,
    selectedItem,
    feedback,
    form,
    canCreate: role === 'SUPERADMIN' || role === 'AREA_OWNER',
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
