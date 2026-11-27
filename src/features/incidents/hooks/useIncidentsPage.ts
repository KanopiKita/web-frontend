'use client'

import { useEffect, useMemo, useState } from 'react'

import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'

import { useIncidents } from './useIncidents'
import { getIncidentsErrorMessage } from '../errors'
import { toIncidentRow, toTreeOption } from '../lib'
import { createIncidentSchema } from '../schemas'
import type {
  CreateIncidentFormValues,
  IncidentFeedbackState,
  IncidentRow,
  IncidentsPageController
} from '../types'

export function useIncidentsPage(): IncidentsPageController {
  const {
    incidentsQuery,
    treesQuery,
    surveyorsQuery,
    createIncident,
    triageIncident
  } = useIncidents()

  const [feedback, setFeedback] = useState<IncidentFeedbackState | null>(null)
  const [createOpen, setCreateOpen] = useState(false)
  const [selectedIncident, setSelectedIncident] = useState<IncidentRow | null>(null)
  const [assigneeId, setAssigneeId] = useState('')

  const createForm = useForm<CreateIncidentFormValues>({
    resolver: zodResolver(createIncidentSchema),
    defaultValues: { treeId: '', severity: 'high', description: '' }
  })

  const rows = useMemo(
    () => (incidentsQuery.data || []).map(toIncidentRow),
    [incidentsQuery.data]
  )

  const treeOptions = useMemo(
    () => (treesQuery.data || []).map(toTreeOption),
    [treesQuery.data]
  )

  const surveyors = surveyorsQuery.data || []

  useEffect(() => {
    if (treeOptions.length > 0 && !createForm.getValues('treeId')) {
      createForm.setValue('treeId', treeOptions[0].id)
    }
  }, [createForm, treeOptions])

  const error = incidentsQuery.error
    ? getIncidentsErrorMessage(incidentsQuery.error, 'Gagal memuat insiden.')
    : null

  const treeError = treesQuery.error
    ? getIncidentsErrorMessage(treesQuery.error, 'Gagal memuat daftar pohon.')
    : null

  const openCreate = () => {
    createForm.reset({
      treeId: treeOptions[0]?.id || '',
      severity: 'high',
      description: ''
    })
    setCreateOpen(true)
  }

  const closeCreate = () => setCreateOpen(false)

  const submitCreate = createForm.handleSubmit(async values => {
    try {
      await createIncident.mutateAsync({
        tree_id: values.treeId,
        severity: values.severity,
        description: values.description.trim()
      })
      closeCreate()
      createForm.reset()
      setFeedback({ type: 'success', message: 'Laporan insiden berhasil disimpan.' })
    } catch (submitError) {
      setFeedback({
        type: 'error',
        message: getIncidentsErrorMessage(submitError, 'Gagal melaporkan insiden.')
      })
    }
  })

  const openTriage = (row: IncidentRow) => {
    setSelectedIncident(row)
    setAssigneeId('')
  }

  const closeTriage = () => setSelectedIncident(null)

  const triage = async (status: 'INSPECTION_ASSIGNED' | 'RESOLVED') => {
    if (!selectedIncident) return
    if (status === 'INSPECTION_ASSIGNED' && !assigneeId) return

    try {
      await triageIncident.mutateAsync({
        id: selectedIncident.id,
        input: {
          status,
          assignee_id: status === 'INSPECTION_ASSIGNED' ? assigneeId : undefined
        }
      })
      closeTriage()
      setFeedback({ type: 'success', message: 'Keputusan triage berhasil disimpan.' })
    } catch (submitError) {
      setFeedback({
        type: 'error',
        message: getIncidentsErrorMessage(submitError, 'Gagal menyimpan triage.')
      })
    }
  }

  return {
    rows,
    loading: incidentsQuery.isLoading,
    error,
    feedback,
    createOpen,
    createForm,
    treeOptions,
    treeError,
    selectedIncident,
    surveyors,
    assigneeId,
    isCreating: createIncident.isPending,
    isTriaging: triageIncident.isPending,
    openCreate,
    closeCreate,
    submitCreate,
    openTriage,
    closeTriage,
    changeAssignee: setAssigneeId,
    triage,
    clearFeedback: () => setFeedback(null)
  }
}
