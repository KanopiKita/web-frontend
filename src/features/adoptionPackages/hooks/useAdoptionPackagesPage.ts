'use client'

import { useState } from 'react'

import { zodResolver } from '@hookform/resolvers/zod'
import { useFieldArray, useForm } from 'react-hook-form'

import { useQueryClient } from '@tanstack/react-query'

import { packageKeys } from '../queryKeys'
import { packageFormSchema } from '../schemas'
import type { AdoptionPackageDto, PackageFormValues, PackageInput } from '../types'
import { useAdoptionPackageMutations, useAdoptionPackages } from './useAdoptionPackages'

const EMPTY_FORM: PackageFormValues = {
  name: '',
  description: '',
  amount: '',
  benefits: [{ value: '' }],
  minNames: '1',
  maxNames: '1',
  active: true
}

const toForm = (pkg: AdoptionPackageDto): PackageFormValues => ({
  name: pkg.name,
  description: pkg.description ?? '',
  amount: String(pkg.amount),
  benefits: pkg.benefits.length ? pkg.benefits.map(value => ({ value })) : [{ value: '' }],
  minNames: String(pkg.minNames),
  maxNames: String(pkg.maxNames),
  active: pkg.active
})

export function useAdoptionPackagesPage() {
  const query = useAdoptionPackages()
  const queryClient = useQueryClient()
  const { create, update, remove, reorder } = useAdoptionPackageMutations()
  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState<AdoptionPackageDto | null>(null)
  const [deleting, setDeleting] = useState<AdoptionPackageDto | null>(null)
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null)

  const form = useForm<PackageFormValues>({
    resolver: zodResolver(packageFormSchema),
    defaultValues: EMPTY_FORM
  })
  const benefits = useFieldArray({ control: form.control, name: 'benefits' })

  const openCreate = () => {
    setEditing(null)
    form.reset(EMPTY_FORM)
    setFormOpen(true)
    setFeedback(null)
  }

  const openEdit = (pkg: AdoptionPackageDto) => {
    setEditing(pkg)
    form.reset(toForm(pkg))
    setFormOpen(true)
    setFeedback(null)
  }

  const closeForm = () => {
    setFormOpen(false)
    setEditing(null)
  }

  const submit = form.handleSubmit(async values => {
    setFeedback(null)

    try {
      const input: PackageInput = {
        name: values.name,
        description: values.description || null,
        amount: Number(values.amount),
        benefits: values.benefits.map(item => item.value.trim()).filter(Boolean),
        min_names: Number(values.minNames),
        max_names: Number(values.maxNames),
        active: values.active
      }

      if (editing) {
        await update.mutateAsync({ id: editing.id, input })
      } else {
        await create.mutateAsync(input)
      }

      setFeedback({
        type: 'success',
        message: editing ? `Paket "${values.name}" berhasil diperbarui.` : `Paket "${values.name}" berhasil dibuat.`
      })
      closeForm()
    } catch (error) {
      setFeedback({
        type: 'error',
        message: error instanceof Error ? error.message : 'Gagal menyimpan paket adopsi.'
      })
    }
  })

  const reorderRows = async (rows: AdoptionPackageDto[]) => {
    const reordered = rows.map((row, index) => ({ ...row, sortOrder: (index + 1) * 10 }))
    queryClient.setQueryData(packageKeys.list(), reordered)
    setFeedback(null)

    try {
      await reorder.mutateAsync(reordered.map(row => ({ id: row.id, sort_order: row.sortOrder })))
      setFeedback({ type: 'success', message: 'Urutan paket berhasil disimpan.' })
    } catch (error) {
      setFeedback({
        type: 'error',
        message: error instanceof Error ? error.message : 'Gagal menyimpan urutan paket.'
      })
      await queryClient.invalidateQueries({ queryKey: packageKeys.all })
    }
  }

  const confirmDelete = async () => {
    if (!deleting) return
    setFeedback(null)

    try {
      const result = await remove.mutateAsync(deleting.id)
      setFeedback({
        type: 'success',
        message: result.deactivated
          ? `Paket "${deleting.name}" dinonaktifkan karena sudah dipakai transaksi.`
          : `Paket "${deleting.name}" berhasil dihapus.`
      })
      setDeleting(null)
    } catch (error) {
      setFeedback({
        type: 'error',
        message: error instanceof Error ? error.message : 'Gagal menghapus paket adopsi.'
      })
    }
  }

  return {
    rows: query.data ?? [],
    loading: query.isPending,
    error: query.error instanceof Error ? query.error.message : null,
    feedback,
    clearFeedback: () => setFeedback(null),
    formOpen,
    editing,
    deleting,
    form,
    benefits,
    submitting: create.isPending || update.isPending,
    deletingPending: remove.isPending,
    openCreate,
    openEdit,
    closeForm,
    submit,
    setDeleting,
    closeDelete: () => setDeleting(null),
    confirmDelete,
    reorderRows,
    reordering: reorder.isPending
  }
}
