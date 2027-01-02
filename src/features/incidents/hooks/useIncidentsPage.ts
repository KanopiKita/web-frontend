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
  IncidentsPageController,
  TriageIncidentInput
} from '../types'

export function useIncidentsPage(): IncidentsPageController {
  const {
    incidentsQuery,
    treesQuery,
    createIncident,
    triageIncident
  } = useIncidents()

  const [feedback, setFeedback] = useState<IncidentFeedbackState | null>(null)
  const [createOpen, setCreateOpen] = useState(false)
  const [selectedIncident, setSelectedIncident] = useState<IncidentRow | null>(null)
  const [triageError, setTriageError] = useState<string | null>(null)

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
    setTriageError(null)
  }

  const closeTriage = () => setSelectedIncident(null)

  const triage = async (input: TriageIncidentInput) => {
    if (!selectedIncident) return
    setTriageError(null)

    try {
      await triageIncident.mutateAsync({
        id: selectedIncident.id,
        input
      })
      closeTriage()
      setFeedback({ type: 'success', message: 'Keputusan triage berhasil disimpan.' })
    } catch (submitError) {
      setTriageError(getIncidentsErrorMessage(submitError, 'Gagal menyimpan triage.'))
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
    triageError,
    isCreating: createIncident.isPending,
    isTriaging: triageIncident.isPending,
    openCreate,
    closeCreate,
    submitCreate,
    openTriage,
    closeTriage,
    triage,
    clearFeedback: () => setFeedback(null)
  }
}
