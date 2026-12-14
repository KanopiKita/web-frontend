import type { FormEventHandler } from 'react'

import type { UseFormReturn } from 'react-hook-form'

import type { z } from 'zod'

import type { KanopiRoleCode } from '@/libs/rbacConfig'

import type { createAdoptionOrderSchema } from '../schemas'

export type AdoptionOrderStatus = 'PAID' | 'PENDING' | 'CANCELLED' | 'EXPIRED'

export interface AdoptionPackageDto {
  id: string
  name: string
  amount: string | number
  minNames: number
  maxNames: number
  policyVersion: string
  active: boolean
}

export interface AdoptionTreeSpeciesDto {
  localName: string
  scientificName: string
}

export interface AdoptionTreeDto {
  id: string
  treeCode: string
  adoptionStatus: string
  adoption_price?: number | null
  species?: AdoptionTreeSpeciesDto | null
}

export interface AdoptionOrderCertificateDto {
  certificateNo: string
  status: string
}

export interface AdoptionOrderDto {
  orderNo: string
  orgId?: string | null
  amount: string | number
  currency: string
  status: AdoptionOrderStatus
  createdAt: string
  payer?: { name: string } | null
  package?: { name: string } | null
  tree?: { treeCode: string; area?: { name: string } | null } | null
  adoption?: { certificates?: AdoptionOrderCertificateDto[] } | null
}

export interface AdoptionOrderRow {
  orderId: string
  adopterName: string
  adopterType: 'ORGANIZATION' | 'INDIVIDUAL'
  package: string
  treeCode: string
  area: string
  amount: string
  gateway: string
  date: string
  status: AdoptionOrderStatus
  certId: string
}

export interface CreateAdoptionOrderInput {
  tree_id: string
  package_id: string
}

export interface AdoptionOrderCreated {
  orderNo: string
}

export interface ReconcileOrderResult {
  status: 'success' | 'already_paid'
}

export type CreateAdoptionOrderFormValues = z.infer<typeof createAdoptionOrderSchema>

export interface FeedbackState {
  type: 'success' | 'error'
  message: string
}


export interface AdoptionOrdersTableProps {
  rows: AdoptionOrderRow[]
  loading: boolean
  role: KanopiRoleCode
  submitting: boolean
  onReconcile: (orderNo: string) => void
}

export interface CreateAdoptionOrderDialogProps {
  open: boolean
  packages: AdoptionPackageDto[]
  trees: AdoptionTreeDto[]
  form: UseFormReturn<CreateAdoptionOrderFormValues>
  submitting: boolean
  onClose: () => void
  onSubmit: FormEventHandler<HTMLFormElement>
}

export interface AdoptionsPageController {
  role: KanopiRoleCode
  packages: AdoptionPackageDto[]
  eligibleTrees: AdoptionTreeDto[]
  rows: AdoptionOrderRow[]
  loading: boolean
  feedback: FeedbackState | null
  createOrderOpen: boolean
  submitting: boolean
  form: UseFormReturn<CreateAdoptionOrderFormValues>
  openCreateOrder: () => void
  closeCreateOrder: () => void
  submitCreateOrder: FormEventHandler<HTMLFormElement>
  reconcileOrder: (orderNo: string) => void
  exportFinanceCsv: () => void
  clearFeedback: () => void
}
