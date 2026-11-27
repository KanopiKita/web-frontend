'use client'

import { useQuery } from '@tanstack/react-query'

import { useOptimistic } from '@/hooks/useOptimistic'

import { onboardingApi } from '../api'
import { onboardingQueryKeys } from '../queryKeys'
import type {
  AdminOnboardingApplication,
  OnboardingStatus,
  ReviewOnboardingVariables
} from '../types'

function decisionStatus(decision: ReviewOnboardingVariables['input']['decision']): OnboardingStatus {
  if (decision === 'APPROVED') return 'APPROVED'
  if (decision === 'REJECTED') return 'REJECTED'

  return 'NEEDS_REVISION'
}

export function useAdminOnboarding() {
  const query = useQuery({
    queryKey: onboardingQueryKeys.admin(),
    queryFn: onboardingApi.listForReview,
    staleTime: 10_000
  })

  const review = useOptimistic<
    AdminOnboardingApplication,
    Error,
    ReviewOnboardingVariables,
    AdminOnboardingApplication[]
  >({
    queryKey: onboardingQueryKeys.admin(),
    mutationFn: async ({ id, input, user }) => {
      const result = await onboardingApi.review(id, input)
      const now = new Date().toISOString()

      return {
        ...result,
        id,
        created_at: now,
        updated_at: now,
        user
      }
    },
    optimisticUpdate: (current, variables) => {
      const decisions = new Map(
        (variables.input.documents || []).map(document => [document.kind, document])
      )

      const status = decisionStatus(variables.input.decision)
      const now = new Date().toISOString()

      return (current || []).map(application => {
        if (application.id !== variables.id) return application

        const documents = application.documents.map(document => {
          const decision = decisions.get(document.kind)

          if (decision) {
            return {
              ...document,
              status: decision.decision,
              review_notes: decision.notes || null,
              reviewed_at: now
            }
          }

          if (status === 'APPROVED' && document.status === 'PENDING') {
            return { ...document, status: 'VERIFIED' as const, reviewed_at: now }
          }

          return document
        })

        return {
          ...application,
          status,
          review_notes: variables.input.notes || null,
          documents
        }
      })
    }
  })

  return { query, review }
}
