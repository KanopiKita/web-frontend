'use client'

import { useQuery } from '@tanstack/react-query'

import { useOptimistic } from '@/hooks/useOptimistic'

import { onboardingApi } from '../api'
import { onboardingQueryKeys } from '../queryKeys'
import type { OnboardingApplication, OnboardingDocumentInput, SaveOnboardingInput } from '../types'

function pendingDocuments(documents: OnboardingDocumentInput[]) {
  return documents.map(document => ({
    ...document,
    url: document.url || '',
    status: 'PENDING' as const,
    review_notes: null,
    reviewed_at: null
  }))
}

export function useOnboarding() {
  const query = useQuery({
    queryKey: onboardingQueryKeys.mine(),
    queryFn: onboardingApi.getMine,
    staleTime: 10_000
  })

  const saveDraft = useOptimistic<
    OnboardingApplication,
    Error,
    SaveOnboardingInput,
    OnboardingApplication
  >({
    queryKey: onboardingQueryKeys.mine(),
    mutationFn: onboardingApi.saveDraft,
    optimisticUpdate: (current, input) => ({
      status: 'DRAFT',
      requested_role: input.requested_role,
      account_type: input.account_type || 'INDIVIDUAL',
      data: input.data,
      documents: pendingDocuments(input.documents),
      review_notes: current?.review_notes || null,
      submitted_at: current?.submitted_at || null,
      decided_at: current?.decided_at || null
    })
  })

  const submit = useOptimistic<
    OnboardingApplication,
    Error,
    SaveOnboardingInput,
    OnboardingApplication
  >({
    queryKey: onboardingQueryKeys.mine(),
    mutationFn: onboardingApi.submit,
    optimisticUpdate: (current, input) => ({
      status:
        input.requested_role === 'ADOPTER' &&
        (input.account_type || 'INDIVIDUAL') === 'INDIVIDUAL'
          ? 'APPROVED'
          : 'PENDING',
      requested_role: input.requested_role,
      account_type: input.account_type || 'INDIVIDUAL',
      data: input.data,
      documents: pendingDocuments(input.documents),
      review_notes: null,
      submitted_at: new Date().toISOString(),
      decided_at: null
    })
  })

  return { query, saveDraft, submit }
}
