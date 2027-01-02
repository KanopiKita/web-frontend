'use client'

import { useMemo, useState } from 'react'

import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'

import {
  EMPTY_REQUIREMENT_FORM,
  filterRequirements,
  requirementToForm,
  toRequirementInput,
  type RequirementAccountType,
  type RequirementRole
} from '../lib'
import { documentRequirementFormSchema } from '../schemas'
import type {
  DocumentRequirementDto,
  DocumentRequirementFormValues,
  DocumentRequirementsPageState
} from '../types'
import { useDocumentRequirementMutations, useDocumentRequirementsList } from './useDocumentRequirements'

export function useDocumentRequirementsPage(): DocumentRequirementsPageState {
  const list = useDocumentRequirementsList()
  const { create, update, remove } = useDocumentRequirementMutations()
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(
    null
  )
  const [roleFilter, setRoleFilter] = useState<RequirementRole | 'ANY'>('ANY')
  const [accountFilter, setAccountFilter] = useState<RequirementAccountType | 'ANY'>('ANY')
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'ACTIVE' | 'INACTIVE'>('ALL')
  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState<DocumentRequirementDto | null>(null)
  const [deleting, setDeleting] = useState<DocumentRequirementDto | null>(null)

  const form = useForm<DocumentRequirementFormValues>({
    resolver: zodResolver(documentRequirementFormSchema) as never,
    defaultValues: { ...EMPTY_REQUIREMENT_FORM, allowedTypes: [...EMPTY_REQUIREMENT_FORM.allowedTypes] }
  })

  const rows = useMemo(
    () =>
      filterRequirements(list.data ?? [], {
        role: roleFilter,
        accountType: accountFilter,
        status: statusFilter
      }),
    [list.data, roleFilter, accountFilter, statusFilter]
  )

  const resetFormState = () => {
    setFormOpen(false)
    setEditing(null)
    form.reset({ ...EMPTY_REQUIREMENT_FORM, allowedTypes: [...EMPTY_REQUIREMENT_FORM.allowedTypes] })
  }

  const openCreate = () => {
    resetFormState()
    setFormOpen(true)
  }

  const openEdit = (row: DocumentRequirementDto) => {
    resetFormState()
    setEditing(row)
    form.reset(requirementToForm(row))
    setFormOpen(true)
  }

  const closeForm = () => resetFormState()

  const submitForm = form.handleSubmit(async values => {
    setFeedback(null)

    try {
      const input = toRequirementInput(values)

      if (editing) {
        await update.mutateAsync({ id: editing.id, input })
        setFeedback({ type: 'success', message: `Persyaratan "${input.name}" berhasil diperbarui.` })
      } else {
        await create.mutateAsync(input)
        setFeedback({ type: 'success', message: `Persyaratan "${input.name}" berhasil ditambahkan.` })
      }
      resetFormState()
    } catch (error) {
      setFeedback({
        type: 'error',
        message: error instanceof Error ? error.message : 'Gagal menyimpan persyaratan dokumen.'
      })
    }
  })

  const openDelete = (row: DocumentRequirementDto) => {
    setDeleting(row)
    setFeedback(null)
  }

  const closeDelete = () => setDeleting(null)

  const confirmDelete = async () => {
    if (!deleting) return
    setFeedback(null)

    try {
      await remove.mutateAsync(deleting.id)
      setFeedback({ type: 'success', message: `Persyaratan "${deleting.name}" berhasil dihapus.` })
      setDeleting(null)
    } catch (error) {
      setFeedback({
        type: 'error',
        message: error instanceof Error ? error.message : 'Gagal menghapus persyaratan dokumen.'
      })
      setDeleting(null)
    }
  }

  return {
    rows,
    loading: list.isPending,
    error: list.error instanceof Error ? list.error.message : null,
    feedback,
    roleFilter,
    accountFilter,
    statusFilter,
    formOpen,
    editing,
    deleting,
    isPending: create.isPending || update.isPending,
    isDeleting: remove.isPending,
    form,
    setRoleFilter,
    setAccountFilter,
    setStatusFilter,
    openCreate,
    openEdit,
    closeForm,
    submitForm,
    openDelete,
    closeDelete,
    confirmDelete: () => void confirmDelete(),
    clearFeedback: () => setFeedback(null)
  }
}
