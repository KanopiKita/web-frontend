import { DOCUMENT_TYPE_CODES } from '@/libs/documents'

import type {
  CreateDocumentRequirementInput,
  DocumentRequirementDto,
  DocumentRequirementFormValues
} from './types'

export type RequirementRole = 'ADOPTER' | 'AREA_OWNER' | 'SURVEYOR'
export type RequirementAccountType = 'ALL' | 'INDIVIDUAL' | 'CORPORATE'

export const REQUIREMENT_ROLE_OPTIONS: { value: RequirementRole; label: string }[] = [
  { value: 'ADOPTER', label: 'Adopter' },
  { value: 'AREA_OWNER', label: 'Pengelola Lahan / Kawasan' },
  { value: 'SURVEYOR', label: 'Surveyor' }
]

export const REQUIREMENT_ACCOUNT_TYPE_OPTIONS: {
  value: RequirementAccountType
  label: string
}[] = [
  { value: 'ALL', label: 'Semua Tipe Akun' },
  { value: 'INDIVIDUAL', label: 'Perorangan' },
  { value: 'CORPORATE', label: 'Badan Usaha / Perusahaan' }
]

export function roleLabel(role: string): string {
  return REQUIREMENT_ROLE_OPTIONS.find(option => option.value === role)?.label || role
}

export function accountTypeLabel(accountType: string): string {
  return (
    REQUIREMENT_ACCOUNT_TYPE_OPTIONS.find(option => option.value === accountType)?.label ||
    accountType
  )
}

export const EMPTY_REQUIREMENT_FORM: DocumentRequirementFormValues = {
  roleCode: 'AREA_OWNER',
  accountType: 'ALL',
  name: '',
  description: '',
  allowedTypes: [...DOCUMENT_TYPE_CODES],
  maxSizeMb: 5,
  isRequired: true,
  isActive: true
}

export function requirementToForm(row: DocumentRequirementDto): DocumentRequirementFormValues {
  return {
    roleCode: row.role_code,
    accountType: row.account_type,
    name: row.name,
    description: row.description || '',
    allowedTypes: [...(row.allowed_types || [])],
    maxSizeMb: row.max_size_mb,
    isRequired: row.is_required,
    isActive: row.is_active
  }
}

export function toRequirementInput(
  values: DocumentRequirementFormValues
): CreateDocumentRequirementInput {
  return {
    role_code: values.roleCode,
    account_type: values.accountType,
    name: values.name.trim(),
    description: values.description.trim(),
    allowed_types: values.allowedTypes,
    max_size_mb: values.maxSizeMb,
    is_required: values.isRequired,
    is_active: values.isActive
  }
}

export function filterRequirements(
  rows: DocumentRequirementDto[],
  filters: {
    role: RequirementRole | 'ANY'
    accountType: RequirementAccountType | 'ANY'
    status: 'ALL' | 'ACTIVE' | 'INACTIVE'
  }
): DocumentRequirementDto[] {
  return rows.filter(row => {
    if (filters.role !== 'ANY' && row.role_code !== filters.role) return false
    if (filters.accountType !== 'ANY' && row.account_type !== filters.accountType) return false
    if (filters.status === 'ACTIVE' && !row.is_active) return false
    if (filters.status === 'INACTIVE' && row.is_active) return false

    return true
  })
}
