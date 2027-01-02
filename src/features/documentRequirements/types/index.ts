import type { FormEventHandler } from 'react'

import type { UseFormReturn } from 'react-hook-form'

import type { DocumentTypeCode } from '@/libs/documents'

import type { RequirementAccountType, RequirementRole } from '../lib'

export interface DocumentRequirementDto {
  id: string
  role_code: RequirementRole
  account_type: RequirementAccountType
  kind: string
  name: string
  description: string
  allowed_types: DocumentTypeCode[]
  max_size_mb: number
  is_required: boolean
  is_active: boolean
  sort_order: number
  created_at?: string
  updated_at?: string
}

export interface DocumentRequirementFormValues {
  roleCode: RequirementRole
  accountType: RequirementAccountType
  name: string
  description: string
  allowedTypes: DocumentTypeCode[]
  maxSizeMb: number
  isRequired: boolean
  isActive: boolean
}

export interface CreateDocumentRequirementInput {
  role_code: RequirementRole
  account_type: RequirementAccountType
  name: string
  description: string
  allowed_types: DocumentTypeCode[]
  max_size_mb: number
  is_required: boolean
  is_active: boolean
}

export type UpdateDocumentRequirementInput = Partial<CreateDocumentRequirementInput>

export interface DocumentRequirementsPageState {
  rows: DocumentRequirementDto[]
  loading: boolean
  error: string | null
  feedback: { type: 'success' | 'error'; message: string } | null
  roleFilter: RequirementRole | 'ANY'
  accountFilter: RequirementAccountType | 'ANY'
  statusFilter: 'ALL' | 'ACTIVE' | 'INACTIVE'
  formOpen: boolean
  editing: DocumentRequirementDto | null
  deleting: DocumentRequirementDto | null
  isPending: boolean
  isDeleting: boolean
  form: UseFormReturn<DocumentRequirementFormValues>
  setRoleFilter: (value: RequirementRole | 'ANY') => void
  setAccountFilter: (value: RequirementAccountType | 'ANY') => void
  setStatusFilter: (value: 'ALL' | 'ACTIVE' | 'INACTIVE') => void
  openCreate: () => void
  openEdit: (row: DocumentRequirementDto) => void
  closeForm: () => void
  submitForm: FormEventHandler<HTMLFormElement>
  openDelete: (row: DocumentRequirementDto) => void
  closeDelete: () => void
  confirmDelete: () => void
  clearFeedback: () => void
}

export interface DocumentRequirementFormDialogProps {
  open: boolean
  editing: DocumentRequirementDto | null
  form: UseFormReturn<DocumentRequirementFormValues>
  isPending: boolean
  onClose: () => void
  onSubmit: FormEventHandler<HTMLFormElement>
}

export interface DeleteDocumentRequirementDialogProps {
  requirement: DocumentRequirementDto | null
  isPending: boolean
  onClose: () => void
  onConfirm: () => void
}
