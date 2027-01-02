'use client'

import { useMemo, useState } from 'react'

import { getOnboardingErrorMessage } from '../errors'
import {
  countAdminApplications,
  filterAdminApplications
} from '../lib'
import type {
  AdminOnboardingApplication,
  AdminOnboardingFeedback,
  AdminOnboardingFilter,
  AdminOnboardingRoleFilter,
  ReviewOnboardingInput
} from '../types'
import { useAdminOnboarding } from './useAdminOnboarding'

export function useAdminOnboardingPage() {
  const { query, review } = useAdminOnboarding()
  const [roleFilter, setRoleFilter] = useState<AdminOnboardingRoleFilter>('ALL')
  const [statusFilter, setStatusFilter] = useState<AdminOnboardingFilter>('ALL')
  const [selected, setSelected] = useState<AdminOnboardingApplication | null>(null)
  const [feedback, setFeedback] = useState<AdminOnboardingFeedback | null>(null)

  const roleApplications = useMemo(
    () => filterAdminApplications(query.data || [], roleFilter),
    [query.data, roleFilter]
  )

  const counts = useMemo(() => countAdminApplications(roleApplications), [roleApplications])

  const rows = useMemo(() => {
    if (statusFilter === 'ALL') return roleApplications

    return roleApplications.filter(application => application.status === statusFilter)
  }, [roleApplications, statusFilter])

  const openReview = (application: AdminOnboardingApplication) => {
    setFeedback(null)
    setSelected(application)
  }

  const closeReview = () => {
    setSelected(null)
  }

  const submitReview = async (input: ReviewOnboardingInput) => {
    if (!selected) return

    try {
      await review.mutateAsync({ id: selected.id, input, user: selected.user })
      setFeedback({
        type: 'success',
        message:
          input.decision === 'APPROVED'
            ? 'Pengajuan disetujui.'
            : input.decision === 'NEEDS_REVISION'
              ? 'Pengajuan dikembalikan untuk revisi.'
              : 'Pengajuan ditolak.'
      })
      setSelected(null)
    } catch (error) {
      setFeedback({
        type: 'error',
        message: getOnboardingErrorMessage(error, 'Gagal memproses review onboarding.')
      })
    }
  }

  return {
    rows,
    counts,
    roleFilter,
    statusFilter,
    setRoleFilter,
    setStatusFilter,
    selected,
    openReview,
    closeReview,
    submitReview,
    feedback,
    clearFeedback: () => setFeedback(null),
    loading: query.isLoading,
    error: query.error
      ? getOnboardingErrorMessage(query.error, 'Gagal memuat pengajuan onboarding.')
      : null,
    isFetching: query.isFetching,
    isReviewing: review.isPending,
    refetch: query.refetch
  }
}
