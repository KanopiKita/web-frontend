'use client'

import { useMemo, useState } from 'react'

import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'

import { downloadCsv } from '@/utils/csv'

import { useUsers } from './useUsers'
import { getUsersErrorMessage } from '../errors'
import { USER_CSV_COLUMNS, toUserRow } from '../lib'
import { editUserSchema, inviteUserSchema } from '../schemas'
import type {
  EditUserFormValues,
  FeedbackState,
  InviteUserFormValues,
  UserRow,
  UsersPageController
} from '../types'

export function useUsersPage(): UsersPageController {
  const {
    usersQuery,
    createUser,
    updateUser,
    verifyUser: verifyUserMutation,
    deleteUser: deleteUserMutation
  } = useUsers()

  const [feedback, setFeedback] = useState<FeedbackState | null>(null)
  const [inviteOpen, setInviteOpen] = useState(false)
  const [editingUser, setEditingUser] = useState<UserRow | null>(null)
  const [managingUser, setManagingUser] = useState<UserRow | null>(null)
  const [deletingUser, setDeletingUser] = useState<UserRow | null>(null)

  const inviteForm = useForm<InviteUserFormValues>({
    resolver: zodResolver(inviteUserSchema),
    defaultValues: { name: '', email: '', phone: '', password: '' }
  })

  const editForm = useForm<EditUserFormValues>({
    resolver: zodResolver(editUserSchema),
    defaultValues: { name: '', phone: '' }
  })

  const rows = useMemo(() => (usersQuery.data || []).map(toUserRow), [usersQuery.data])

  const error = usersQuery.error
    ? getUsersErrorMessage(usersQuery.error, 'Gagal memuat pengguna.')
    : null

  const openInvite = () => {
    inviteForm.reset({ name: '', email: '', phone: '', password: '' })
    setInviteOpen(true)
  }

  const closeInvite = () => setInviteOpen(false)

  const submitInvite = inviteForm.handleSubmit(async values => {
    try {
      await createUser.mutateAsync({
        name: values.name.trim(),
        email: values.email.trim(),
        password: values.password,
        phone: values.phone.trim() || undefined
      })
      closeInvite()
      inviteForm.reset()
      setFeedback({ type: 'success', message: `Pengguna baru (${values.email}) berhasil ditambahkan.` })
    } catch (submitError) {
      setFeedback({
        type: 'error',
        message: getUsersErrorMessage(submitError, 'Gagal membuat pengguna baru.')
      })
    }
  })

  const openEdit = (row: UserRow) => {
    setEditingUser(row)
    editForm.reset({ name: row.name, phone: row.phone })
  }

  const closeEdit = () => setEditingUser(null)

  const submitEdit = editForm.handleSubmit(async values => {
    if (!editingUser) return

    try {
      await updateUser.mutateAsync({
        id: editingUser.id,
        input: {
          name: values.name.trim(),
          phone: values.phone.trim() || undefined
        }
      })
      closeEdit()
      setFeedback({ type: 'success', message: `Data akun "${values.name}" berhasil diperbarui.` })
    } catch (submitError) {
      setFeedback({
        type: 'error',
        message: getUsersErrorMessage(submitError, 'Gagal memperbarui pengguna.')
      })
    }
  })

  const openManage = (row: UserRow) => setManagingUser(row)
  const closeManage = () => setManagingUser(null)

  const verifyUser = async (status: 'VERIFIED' | 'REJECTED') => {
    if (!managingUser) return

    try {
      await verifyUserMutation.mutateAsync({ id: managingUser.id, status })
      setFeedback({
        type: 'success',
        message: `Status verifikasi akun ${managingUser.name} diubah menjadi ${status}.`
      })
      closeManage()
    } catch (submitError) {
      setFeedback({
        type: 'error',
        message: getUsersErrorMessage(submitError, 'Gagal memperbarui status verifikasi pengguna.')
      })
    }
  }

  const exportCsv = () => {
    downloadCsv('daftar-pengguna-kanopi-kita.csv', rows, USER_CSV_COLUMNS)
  }

  const openDelete = (row: UserRow) => setDeletingUser(row)
  const closeDelete = () => setDeletingUser(null)

  const deleteUser = async () => {
    if (!deletingUser) return

    try {
      await deleteUserMutation.mutateAsync(deletingUser.id)
      closeDelete()
      setFeedback({ type: 'success', message: `Akun ${deletingUser.name} berhasil dihapus.` })
    } catch (submitError) {
      setFeedback({
        type: 'error',
        message: getUsersErrorMessage(submitError, 'Gagal menghapus pengguna.')
      })
    }
  }

  return {
    rows,
    loading: usersQuery.isLoading,
    error,
    feedback,
    inviteOpen,
    editingUser,
    managingUser,
    deletingUser,
    inviteForm,
    editForm,
    isCreating: createUser.isPending,
    isUpdating: updateUser.isPending,
    isVerifying: verifyUserMutation.isPending,
    isDeleting: deleteUserMutation.isPending,
    openInvite,
    closeInvite,
    submitInvite,
    openEdit,
    closeEdit,
    submitEdit,
    openManage,
    closeManage,
    verifyUser,
    openDelete,
    closeDelete,
    deleteUser,
    exportCsv,
    clearFeedback: () => setFeedback(null)
  }
}
