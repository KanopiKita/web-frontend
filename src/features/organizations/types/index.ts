import type { FormEventHandler } from 'react'

import type { UseFormReturn } from 'react-hook-form'

export type OrganizationType = 'COMMUNITY' | 'NGO' | 'GOVERNMENT' | 'CORPORATE'

export type OrganizationVerificationStatus = 'PENDING' | 'VERIFIED' | 'REJECTED'

export type OrganizationMemberRoleCode = 'SURVEYOR' | 'AREA_OWNER' | 'SUPERADMIN'

export interface OrganizationContactDto {
  email?: string
  phone?: string
  website?: string
  address?: string
}

export interface OrganizationDto {
  id: string
  name: string
  type: OrganizationType
  verifyStatus: OrganizationVerificationStatus
  contact?: OrganizationContactDto
  createdAt?: string
}

export interface OrganizationInput {
  name: string
  type: OrganizationType
  contact?: OrganizationContactDto
}

export interface OrganizationFormValues {
  name: string
  type: OrganizationType
  email: string
  phone: string
  website: string
}

export interface OrganizationMemberUserDto {
  id?: string
  name?: string
  email?: string
}

export interface OrganizationMemberRoleDto {
  id?: string
  code?: string
  name?: string
}

export interface OrganizationMemberDto {
  id?: string
  name?: string
  email?: string
  status?: string
  roleCode?: string
  user?: OrganizationMemberUserDto | null
  role?: OrganizationMemberRoleDto | null
}

export interface OrganizationMemberRow {
  key: string
  name: string
  email: string
  role: string
  status: string
}

export interface OrganizationUserOption {
  id: string
  name: string
  email: string
}

export interface OrganizationRoleDto {
  id: string
  code: string
  name?: string
}

export interface OrganizationMemberFormValues {
  userId: string
  roleCode: OrganizationMemberRoleCode
}

export interface AddOrganizationMemberInput {
  organizationId: string
  userId: string
  roleCode: OrganizationMemberRoleCode
}

export interface SetOrganizationMembershipInput {
  role_id: string
  status?: string
}

export interface OrganizationTypeOption {
  value: OrganizationType
  label: string
}

export interface OrganizationMemberRoleOption {
  value: OrganizationMemberRoleCode
  label: string
}

export interface FeedbackState {
  type: 'success' | 'error'
  message: string
}

export interface OrganizationsTableProps {
  rows: OrganizationDto[]
  loading: boolean
  error: string | null
  onEdit: (organization: OrganizationDto) => void
  onManageMembers: (organization: OrganizationDto) => void
  onVerify: (organization: OrganizationDto) => void
}

export interface OrganizationFormDialogProps {
  open: boolean
  mode: 'create' | 'edit'
  form: UseFormReturn<OrganizationFormValues>
  isPending: boolean
  onClose: () => void
  onSubmit: FormEventHandler<HTMLFormElement>
}

export interface OrganizationMembersDialogProps {
  open: boolean
  organizationName: string
  members: OrganizationMemberRow[]
  users: OrganizationUserOption[]
  loadingMembers: boolean
  loadingUsers: boolean
  membersError: string | null
  usersError: string | null
  form: UseFormReturn<OrganizationMemberFormValues>
  onSubmit: FormEventHandler<HTMLFormElement>
  isPending: boolean
  onClose: () => void
}

export interface OrganizationsPageController {
  organizations: OrganizationDto[]
  organizationsLoading: boolean
  organizationsError: string | null
  feedback: FeedbackState | null
  createOpen: boolean
  editingOrganization: OrganizationDto | null
  membersOrganization: OrganizationDto | null
  createForm: UseFormReturn<OrganizationFormValues>
  editForm: UseFormReturn<OrganizationFormValues>
  membersForm: UseFormReturn<OrganizationMemberFormValues>
  members: OrganizationMemberRow[]
  users: OrganizationUserOption[]
  loadingMembers: boolean
  loadingUsers: boolean
  membersError: string | null
  usersError: string | null
  isCreating: boolean
  isUpdating: boolean
  isAddingMember: boolean
  openCreate: () => void
  closeCreate: () => void
  submitCreate: FormEventHandler<HTMLFormElement>
  openEdit: (organization: OrganizationDto) => void
  closeEdit: () => void
  submitEdit: FormEventHandler<HTMLFormElement>
  verifyOrganization: (organization: OrganizationDto) => void
  openMembers: (organization: OrganizationDto) => void
  closeMembers: () => void
  submitMember: FormEventHandler<HTMLFormElement>
  exportCsv: () => void
  clearFeedback: () => void
}
