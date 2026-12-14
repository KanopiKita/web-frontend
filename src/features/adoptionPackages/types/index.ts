import type { FormEventHandler } from 'react'

export interface AdoptionPackageDto {
  id: string
  name: string
  description: string | null
  amount: number
  benefits: string[]
  minNames: number
  maxNames: number
  policyVersion: string
  sortOrder: number
  active: boolean
  createdAt: string
  updatedAt: string
}

export interface PackageBenefitForm {
  value: string
}

export interface PackageFormValues {
  name: string
  description: string
  amount: string
  benefits: PackageBenefitForm[]
  minNames: string
  maxNames: string
  active: boolean
}

export interface PackageInput {
  name: string
  description?: string | null
  amount: number
  benefits: string[]
  min_names: number
  max_names: number
  policy_version?: string
  sort_order?: number
  active?: boolean
}

export interface PackageTableProps {
  rows: AdoptionPackageDto[]
  loading: boolean
  error: string | null
  pending: boolean
  onEdit: (row: AdoptionPackageDto) => void
  onDelete: (row: AdoptionPackageDto) => void
  onReorder: (rows: AdoptionPackageDto[]) => void
}

export interface PackageFormDialogProps {
  open: boolean
  mode: 'create' | 'edit'
  form: import('react-hook-form').UseFormReturn<PackageFormValues>
  benefits: import('react-hook-form').UseFieldArrayReturn<PackageFormValues, 'benefits', 'id'>
  submitting: boolean
  error: string | null
  onClose: () => void
  onSubmit: FormEventHandler<HTMLFormElement>
}

export interface DeletePackageDialogProps {
  pkg: AdoptionPackageDto | null
  pending: boolean
  onClose: () => void
  onConfirm: () => void
}
