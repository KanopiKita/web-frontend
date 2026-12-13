'use client'

import { useQuery } from '@tanstack/react-query'

import { useOptimistic } from '@/hooks/useOptimistic'

import { surveysApi } from '../api'
import { surveysQueryKeys } from '../queryKeys'
import type { ReviewSurveySubmissionInput, SurveySubmissionDto } from '../types'

export function useSurveys() {
  const reviewQueueQuery = useQuery({
    queryKey: surveysQueryKeys.reviewQueue(),
    queryFn: surveysApi.reviewQueue
  })

  const treesQuery = useQuery({
    queryKey: surveysQueryKeys.trees(),
    queryFn: surveysApi.trees
  })

  const incidentsQuery = useQuery({
    queryKey: surveysQueryKeys.incidents(),
    queryFn: surveysApi.incidents
  })

  const reviewSubmission = useOptimistic<
    SurveySubmissionDto,
    Error,
    { id: string; input: ReviewSurveySubmissionInput },
    SurveySubmissionDto[]
  >({
    queryKey: surveysQueryKeys.reviewQueue(),
    mutationFn: ({ id, input }) => surveysApi.review(id, input),
    optimisticUpdate: (current, { id, input }) =>
      (current ?? []).map(submission =>
        submission.id === id ? { ...submission, status: input.decision } : submission
      )
  })

  const sync = async () => {
    await Promise.all([
      reviewQueueQuery.refetch(),
      treesQuery.refetch(),
      incidentsQuery.refetch()
    ])
  }

  return {
    reviewQueueQuery,
    treesQuery,
    incidentsQuery,
    reviewSubmission,
    sync
  }
}
