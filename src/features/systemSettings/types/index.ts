import type { FormEventHandler } from 'react'

import type { UseFormReturn } from 'react-hook-form'
import type { z } from 'zod'

import type { mapCredentialsSchema, manualPaymentSchema } from '../schemas'

export type MapStyleValue = 'satellite-streets-v12' | 'outdoors-v12' | 'light-v11' | 'dark-v11'

export type MapCredentialsFormValues = z.infer<typeof mapCredentialsSchema>
export type ManualPaymentFormValues = z.infer<typeof manualPaymentSchema>

export interface MapboxStyleOption {
  value: MapStyleValue
  label: string
}

export interface FeedbackState {
  type: 'success' | 'error'
  message: string
}

export interface HealthStatus {
  online: boolean
  pingMs: number | null
  checking: boolean
}

export type ReconcilePaymentResult = { status?: string }

export interface MapCredentialsCardProps {
  form: UseFormReturn<MapCredentialsFormValues>
  tokenValid: boolean
  onSubmit: FormEventHandler<HTMLFormElement>
}

export interface ServiceHealthCardProps extends HealthStatus {
  endpoint: string
  onCheck: () => void
}

export interface ManualPaymentCardProps {
  form: UseFormReturn<ManualPaymentFormValues>
  onSubmit: FormEventHandler<HTMLFormElement>
  pending: boolean
}

export interface SystemSettingsPageController extends HealthStatus {
  mapCredentialsForm: UseFormReturn<MapCredentialsFormValues>
  paymentForm: UseFormReturn<ManualPaymentFormValues>
  feedback: FeedbackState | null
  tokenValid: boolean
  apiEndpoint: string
  reconciling: boolean
  checkHealth: () => void
  saveMapCredentials: FormEventHandler<HTMLFormElement>
  reconcilePayment: FormEventHandler<HTMLFormElement>
  clearFeedback: () => void
}
