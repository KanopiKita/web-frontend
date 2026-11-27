'use client'

import { useMemo, useState } from 'react'

import { getOnboardingErrorMessage } from '../errors'
import type {
  AdminOnboardingApplication,
  AdminOnboardingFeedback,
  AdminOnboardingFilter,
  AdminOnboardingRoleFilter,
  ReviewOnboardingInput
} from '../types'
import { useAdminOnboarding } from './useAdminOnboarding'

const EMPTY_COUNTS: Record<AdminOnboardingFilter, number> = {
  PENDING: 0,
  NEEDS_REVISION: 0,
  APPROVED: 0,
  REJECTED: 0,
  ALL: 0
}

export function useAdminOnboardingPage(initialRoleFilter: AdminOnboardingRoleFilter = 'ALL') {
  const { query, review } = useAdminOnboarding()
  const [roleFilter, setRoleFilter] = useState<AdminOnboardingRoleFilter>(initialRoleFilter)
  const [filter, setFilter] = useState<AdminOnboardingFilter>('PENDING')
  const [selected, setSelected] = useState<AdminOnboardingApplication | null>(null)
  const [feedback, setFeedback] = useState<AdminOnboardingFeedback | null>(null)

  const applications = useMemo(() => {
    const data = query.data || []

    if (roleFilter === 'ALL') return data

    return data.filter(application => application.requested_role === roleFilter)
  }, [query.data, roleFilter])

  const counts = useMemo(() => {
    return applications.reduce<Record<AdminOnboardingFilter, number>>(
      (accumulator, application) => {
        accumulator.ALL += 1
        accumulator[application.status as AdminOnboardingFilter] =
          (accumulator[application.status as AdminOnboardingFilter] || 0) + 1

        return accumulator
      },
      { ...EMPTY_COUNTS }
    )
  }, [applications])

  const roleCounts = useMemo(() => {
    const data = query.data || []

    return data.reduce<Record<AdminOnboardingRoleFilter, number>>(
      (accumulator, application) => {
        accumulator.ALL += 1

        const role = application.requested_role as AdminOnboardingRoleFilter

        if (role in accumulator) accumulator[role] += 1

        return accumulator
      },
      { ALL: 0, AREA_OWNER: 0, ADOPTER: 0, SURVEYOR: 0 }
    )
  }, [query.data])

  const rows = useMemo(() => {
    if (filter === 'ALL') return applications

    return applications.filter(application => application.status === filter)
  }, [applications, filter])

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
    applications,
    rows,
    counts,
    roleCounts,
    roleFilter,
    setRoleFilter,
    filter,
    setFilter,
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
