'use client'

import { useEffect, useMemo, useState } from 'react'

import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'

import { downloadCsv } from '@/utils/csv'

import { getOrganizationsErrorMessage } from '../errors'
import {
  EMPTY_ORGANIZATION_FORM,
  EMPTY_ORGANIZATION_MEMBER_FORM,
  ORGANIZATION_CSV_COLUMNS,
  toOrganizationFormValues,
  toOrganizationInput,
  toOrganizationMemberRow
} from '../lib'
import { organizationFormSchema, organizationMemberFormSchema } from '../schemas'
import type {
  FeedbackState,
  OrganizationDto,
  OrganizationFormValues,
  OrganizationMemberFormValues,
  OrganizationsPageController
} from '../types'
import {
  useAddOrganizationMember,
  useOrganizationMembers,
  useOrganizations,
  useOrganizationUserOptions
} from './useOrganizations'

export function useOrganizationsPage(): OrganizationsPageController {
  const { organizationsQuery, createOrganization, updateOrganization, verifyOrganization } = useOrganizations()

  const [feedback, setFeedback] = useState<FeedbackState | null>(null)
  const [createOpen, setCreateOpen] = useState(false)
  const [editingOrganization, setEditingOrganization] = useState<OrganizationDto | null>(null)
  const [membersOrganization, setMembersOrganization] = useState<OrganizationDto | null>(null)

  const createForm = useForm<OrganizationFormValues>({
    resolver: zodResolver(organizationFormSchema),
    defaultValues: EMPTY_ORGANIZATION_FORM
  })

  const editForm = useForm<OrganizationFormValues>({
    resolver: zodResolver(organizationFormSchema),
    defaultValues: EMPTY_ORGANIZATION_FORM
  })

  const membersForm = useForm<OrganizationMemberFormValues>({
    resolver: zodResolver(organizationMemberFormSchema),
    defaultValues: EMPTY_ORGANIZATION_MEMBER_FORM
  })

  const membersQuery = useOrganizationMembers(membersOrganization?.id, Boolean(membersOrganization))
  const usersQuery = useOrganizationUserOptions(Boolean(membersOrganization))
  const addMember = useAddOrganizationMember()

  const organizations = organizationsQuery.data ?? []

  const members = useMemo(
    () => (membersQuery.data ?? []).map(toOrganizationMemberRow),
    [membersQuery.data]
  )

  // Preselect the first available account once the user catalog is loaded.
  useEffect(() => {
    if (!membersOrganization) return

    const users = usersQuery.data ?? []

    if (users.length === 0) return

    const currentUserId = membersForm.getValues('userId')
    const stillAvailable = users.some(user => user.id === currentUserId)

    if (!currentUserId || !stillAvailable) {
      membersForm.setValue('userId', users[0].id)
    }
  }, [membersOrganization, usersQuery.data, membersForm])

  const organizationsError = organizationsQuery.error
    ? getOrganizationsErrorMessage(organizationsQuery.error, 'Gagal memuat daftar organisasi.')
    : null

  const membersError = membersQuery.error
    ? getOrganizationsErrorMessage(membersQuery.error, 'Gagal memuat anggota organisasi.')
    : null

  const usersError = usersQuery.error
    ? getOrganizationsErrorMessage(usersQuery.error, 'Gagal memuat daftar pengguna.')
    : null

  const openCreate = () => {
    createForm.reset(EMPTY_ORGANIZATION_FORM)
    setCreateOpen(true)
  }

  const closeCreate = () => setCreateOpen(false)

  const submitCreate = createForm.handleSubmit(async values => {
    try {
      await createOrganization.mutateAsync(toOrganizationInput(values))
      closeCreate()
      setFeedback({ type: 'success', message: `Organisasi "${values.name}" berhasil didaftarkan!` })
    } catch (error) {
      setFeedback({
        type: 'error',
        message: getOrganizationsErrorMessage(error, 'Gagal menambahkan organisasi.')
      })
    }
  })

  const openEdit = (organization: OrganizationDto) => {
    setEditingOrganization(organization)
    editForm.reset(toOrganizationFormValues(organization))
  }

  const closeEdit = () => setEditingOrganization(null)

  const submitEdit = editForm.handleSubmit(async values => {
    if (!editingOrganization) return

    try {
      await updateOrganization.mutateAsync({
        organizationId: editingOrganization.id,
        input: toOrganizationInput(values)
      })
      closeEdit()
      setFeedback({ type: 'success', message: `Data organisasi "${values.name}" berhasil diperbarui!` })
    } catch (error) {
      setFeedback({
        type: 'error',
        message: getOrganizationsErrorMessage(error, 'Gagal memperbarui organisasi.')
      })
    }
  })

  const verify = async (organization: OrganizationDto) => {
    try {
      await verifyOrganization.mutateAsync({ organizationId: organization.id, status: 'VERIFIED' })
      setFeedback({
        type: 'success',
        message: `Status organisasi "${organization.name}" diperbarui menjadi VERIFIED.`
      })
    } catch (error) {
      setFeedback({
        type: 'error',
        message: getOrganizationsErrorMessage(error, 'Gagal memverifikasi organisasi.')
      })
    }
  }

  const openMembers = (organization: OrganizationDto) => {
    setMembersOrganization(organization)
    membersForm.reset(EMPTY_ORGANIZATION_MEMBER_FORM)
  }

  const closeMembers = () => setMembersOrganization(null)

  const submitMember = membersForm.handleSubmit(async values => {
    if (!membersOrganization) return

    try {
      await addMember.mutateAsync({
        organizationId: membersOrganization.id,
        userId: values.userId,
        roleCode: values.roleCode
      })
      setFeedback({ type: 'success', message: 'Anggota staf baru berhasil ditugaskan ke organisasi!' })
    } catch (error) {
      setFeedback({
        type: 'error',
        message: getOrganizationsErrorMessage(error, 'Gagal menambahkan anggota ke organisasi.')
      })
    }
  })

  const exportCsv = () => {
    downloadCsv('daftar-organisasi-mitra.csv', organizations, ORGANIZATION_CSV_COLUMNS)
  }

  return {
    organizations,
    organizationsLoading: organizationsQuery.isLoading,
    organizationsError,
    feedback,
    createOpen,
    editingOrganization,
    membersOrganization,
    createForm,
    editForm,
    membersForm,
    members,
    users: usersQuery.data ?? [],
    loadingMembers: membersQuery.isLoading,
    loadingUsers: usersQuery.isLoading,
    membersError,
    usersError,
    isCreating: createOrganization.isPending,
    isUpdating: updateOrganization.isPending,
    isAddingMember: addMember.isPending,
    openCreate,
    closeCreate,
    submitCreate,
    openEdit,
    closeEdit,
    submitEdit,
    verifyOrganization: organization => {
      void verify(organization)
    },
    openMembers,
    closeMembers,
    submitMember,
    exportCsv,
    clearFeedback: () => setFeedback(null)
  }
}
