import type { FormEventHandler } from 'react'

import type { UseFormReturn } from 'react-hook-form'

import type { StatusTone } from '@/components/ui/types'

export interface UserRoleDto {
  code: string
  name?: string
}

export interface UserOrganizationDto {
  id: string
  name: string
}

export interface UserMembershipDto {
  status?: string
  role?: UserRoleDto
  organization?: UserOrganizationDto
}

export interface UserDto {
  id: string
  name: string
  email: string
  phone?: string | null
  status?: string
  platformVerification?: string
  createdAt?: string
  memberships?: UserMembershipDto[]
}

export interface UserRow {
  id: string
  code: string
  name: string
  email: string
  phone: string
  role: string
  organization: string
  organizationId: string | null
  verificationStatus: string
  joinedAt: string
}

export interface InviteUserFormValues {
  name: string
  email: string
  phone: string
  password: string
}

export interface EditUserFormValues {
  name: string
  phone: string
}

export interface CreateUserInput {
  name: string
  email: string
  password: string
  phone?: string
}

export interface UpdateUserInput {
  name?: string
  phone?: string
}

export interface FeedbackState {
  type: 'success' | 'error'
  message: string
}

export interface UserRoleMeta {
  label: string
  tone: StatusTone
}

export interface UsersTableProps {
  rows: UserRow[]
  loading: boolean
  error: string | null
  onEdit: (row: UserRow) => void
  onManage: (row: UserRow) => void
  onRoles: (row: UserRow) => void
  onDelete: (row: UserRow) => void
}

export interface InviteUserDialogProps {
  open: boolean
  onClose: () => void
  form: UseFormReturn<InviteUserFormValues>
  onSubmit: FormEventHandler<HTMLFormElement>
  isPending: boolean
}

export interface EditUserDialogProps {
  open: boolean
  onClose: () => void
  form: UseFormReturn<EditUserFormValues>
  onSubmit: FormEventHandler<HTMLFormElement>
  isPending: boolean
}

export interface VerifyUserDialogProps {
  user: UserRow | null
  onClose: () => void
  onVerify: (status: 'VERIFIED' | 'REJECTED') => void
  isPending: boolean
}

export interface ManageUserRolesDialogProps {
  user: UserRow | null
  onClose: () => void
  onSaved: (message: string) => void
}

export interface DeleteUserDialogProps {
  user: UserRow | null
  onClose: () => void
  onConfirm: () => void
  isPending: boolean
}

export interface UsersPageController {
  rows: UserRow[]
  loading: boolean
  error: string | null
  feedback: FeedbackState | null
  inviteOpen: boolean
  editingUser: UserRow | null
  managingUser: UserRow | null
  deletingUser: UserRow | null
  inviteForm: UseFormReturn<InviteUserFormValues>
  editForm: UseFormReturn<EditUserFormValues>
  isCreating: boolean
  isUpdating: boolean
  isVerifying: boolean
  isDeleting: boolean
  openInvite: () => void
  closeInvite: () => void
  submitInvite: FormEventHandler<HTMLFormElement>
  openEdit: (row: UserRow) => void
  closeEdit: () => void
  submitEdit: FormEventHandler<HTMLFormElement>
  openManage: (row: UserRow) => void
  closeManage: () => void
  verifyUser: (status: 'VERIFIED' | 'REJECTED') => void
  openDelete: (row: UserRow) => void
  closeDelete: () => void
  deleteUser: () => void
  exportCsv: () => void
  clearFeedback: () => void
}
