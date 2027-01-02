'use client'

import { useEffect, useMemo, useState } from 'react'

import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'

import { useCan } from '@/features/access/hooks/useAccess'
import { downloadCsv } from '@/utils/csv'

import { adoptionError } from '../errors'
import {
  ADOPTION_FINANCE_CSV_COLUMNS,
  ADOPTION_FINANCE_CSV_FILENAME,
  toAdoptionOrderRow
} from '../lib'
import { createAdoptionOrderSchema } from '../schemas'
import { useAdoptions } from './useAdoptions'
import type {
  AdoptionsPageController,
  CreateAdoptionOrderFormValues,
  FeedbackState
} from '../types'

const LOAD_ERROR_FALLBACK = 'Gagal memuat transaksi.'

export function useAdoptionsPage(): AdoptionsPageController {
  const can = useCan()
  const canOrder = can('adopter.order.create') || can('adoptions.create')
  const canReconcile = can('system.admin') || can('adoptions.reconcile')
  const { packagesQuery, eligibleTreesQuery, ordersQuery, createOrder, reconcileOrder } = useAdoptions()
  const [feedback, setFeedback] = useState<FeedbackState | null>(null)
  const [createOrderOpen, setCreateOrderOpen] = useState(false)

  const packages = useMemo(() => packagesQuery.data ?? [], [packagesQuery.data])
  const eligibleTrees = useMemo(() => eligibleTreesQuery.data ?? [], [eligibleTreesQuery.data])
  const rows = useMemo(() => (ordersQuery.data ?? []).map(toAdoptionOrderRow), [ordersQuery.data])

  const form = useForm<CreateAdoptionOrderFormValues>({
    resolver: zodResolver(createAdoptionOrderSchema),
    defaultValues: { treeId: '', packageId: '' }
  })

  // Surface the initial load failure in the page feedback slot, like the legacy page.
  useEffect(() => {
    const error = packagesQuery.error ?? eligibleTreesQuery.error ?? ordersQuery.error

    if (!error) return

    setFeedback({ type: 'error', message: adoptionError(error, LOAD_ERROR_FALLBACK) })
  }, [packagesQuery.error, eligibleTreesQuery.error, ordersQuery.error])

  // Prefill the first available options when the catalog finishes loading after opening.
  useEffect(() => {
    if (!createOrderOpen) return

    const values = form.getValues()

    if (!values.treeId && eligibleTrees[0]) form.setValue('treeId', eligibleTrees[0].id)
    if (!values.packageId && packages[0]) form.setValue('packageId', packages[0].id)
  }, [createOrderOpen, eligibleTrees, packages, form])

  const openCreateOrder = () => {
    if (!canOrder) return

    form.reset({
      treeId: eligibleTrees[0]?.id ?? '',
      packageId: packages[0]?.id ?? ''
    })
    setCreateOrderOpen(true)
  }

  const closeCreateOrder = () => setCreateOrderOpen(false)

  const submitCreateOrder = form.handleSubmit(async values => {
    if (!canOrder || !values.treeId || !values.packageId) return

    setFeedback(null)

    try {
      const order = await createOrder.mutateAsync({
        tree_id: values.treeId,
        package_id: values.packageId
      })

      setCreateOrderOpen(false)
      form.reset()
      setFeedback({
        type: 'success',
        message: `Order adopsi ${order.orderNo} berhasil dibuat (reservasi 30 menit). Gunakan "Bayar via Duitku" untuk membayar.`
      })
    } catch (error) {
      setFeedback({
        type: 'error',
        message: adoptionError(error, 'Gagal membuat order adopsi baru.')
      })
    }
  })

  const reconcile = async (orderNo: string) => {
    if (!canReconcile) return

    try {
      await reconcileOrder.mutateAsync(orderNo)
      setFeedback({
        type: 'success',
        message: `Order ${orderNo} telah direkonsiliasi LUNAS (PAID) secara manual & sertifikat diterbitkan!`
      })
    } catch (error) {
      setFeedback({
        type: 'error',
        message: adoptionError(error, 'Gagal merekonsiliasi pembayaran.')
      })
    }
  }

  const exportFinanceCsv = () => {
    downloadCsv(ADOPTION_FINANCE_CSV_FILENAME, rows, ADOPTION_FINANCE_CSV_COLUMNS)
  }

  return {
    canOrder,
    canReconcile,
    packages,
    eligibleTrees,
    rows,
    loading: packagesQuery.isPending || eligibleTreesQuery.isPending || ordersQuery.isPending,
    feedback,
    createOrderOpen,
    submitting: createOrder.isPending || reconcileOrder.isPending,
    form,
    openCreateOrder,
    closeCreateOrder,
    submitCreateOrder,
    reconcileOrder: orderNo => void reconcile(orderNo),
    exportFinanceCsv,
    clearFeedback: () => setFeedback(null)
  }
}
