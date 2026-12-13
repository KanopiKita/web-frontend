'use client'

import { useEffect, useState } from 'react'

import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'

import { getApiBaseUrl } from '@/libs/api'

import { systemSettingsError } from '../errors'
import {
  isValidMapboxToken,
  mapCredentialsDefaults,
  manualPaymentDefaults,
  readMapCredentials,
  reconcileSuccessMessage,
  writeMapCredentials
} from '../lib'
import { mapCredentialsSchema, manualPaymentSchema } from '../schemas'
import type {
  FeedbackState,
  MapCredentialsFormValues,
  ManualPaymentFormValues,
  SystemSettingsPageController
} from '../types'
import { useReconcilePayment, useSystemHealth } from './useSystemSettings'

const MAP_CREDENTIALS_SAVED_MESSAGE =
  'Kredensial Mapbox GL & preferensi layer basemap berhasil disimpan! Peta di halaman /areas otomatis mengikuti konfigurasi ini.'

const RECONCILE_FALLBACK_MESSAGE = 'Gagal mengonfirmasi pembayaran manual.'

export function useSystemSettingsPage(): SystemSettingsPageController {
  const health = useSystemHealth()
  const reconcile = useReconcilePayment()
  const [feedback, setFeedback] = useState<FeedbackState | null>(null)

  const mapCredentialsForm = useForm<MapCredentialsFormValues>({
    resolver: zodResolver(mapCredentialsSchema),
    defaultValues: mapCredentialsDefaults
  })

  const paymentForm = useForm<ManualPaymentFormValues>({
    resolver: zodResolver(manualPaymentSchema),
    defaultValues: manualPaymentDefaults
  })

  const resetMapCredentials = mapCredentialsForm.reset

  const mapboxToken = mapCredentialsForm.watch('mapboxToken')

  // Browser storage is only readable after mount, matching the legacy behavior.
  useEffect(() => {
    resetMapCredentials(readMapCredentials())
  }, [resetMapCredentials])

  const saveMapCredentials = mapCredentialsForm.handleSubmit(values => {
    writeMapCredentials(values)
    setFeedback({ type: 'success', message: MAP_CREDENTIALS_SAVED_MESSAGE })
  })

  const reconcilePayment = paymentForm.handleSubmit(async values => {
    const orderNo = values.orderNo.trim()

    setFeedback(null)

    try {
      const result = await reconcile.mutateAsync(orderNo)

      setFeedback({ type: 'success', message: reconcileSuccessMessage(orderNo, result) })
    } catch (error) {
      setFeedback({ type: 'error', message: systemSettingsError(error, RECONCILE_FALLBACK_MESSAGE) })
    }
  })

  return {
    mapCredentialsForm,
    paymentForm,
    feedback,
    tokenValid: isValidMapboxToken(mapboxToken),
    apiEndpoint: getApiBaseUrl(),
    online: health.isSuccess,
    pingMs: health.data ?? null,
    checking: health.isFetching,
    reconciling: reconcile.isPending,
    checkHealth: () => {
      void health.refetch()
    },
    saveMapCredentials,
    reconcilePayment,
    clearFeedback: () => setFeedback(null)
  }
}
