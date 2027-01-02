'use client'

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import { documentRequirementsApi } from '../api'
import { documentRequirementKeys } from '../queryKeys'
import type {
  CreateDocumentRequirementInput,
  UpdateDocumentRequirementInput
} from '../types'

export function useDocumentRequirementsList() {
  return useQuery({
    queryKey: documentRequirementKeys.list(),
    queryFn: () => documentRequirementsApi.list(),
    staleTime: 15_000
  })
}

export function useDocumentRequirementMutations() {
  const queryClient = useQueryClient()
  const invalidate = () =>
    queryClient.invalidateQueries({ queryKey: documentRequirementKeys.all })

  const create = useMutation({
    mutationFn: (input: CreateDocumentRequirementInput) => documentRequirementsApi.create(input),
    onSuccess: invalidate
  })

  const update = useMutation({
    mutationFn: ({ id, input }: { id: string; input: UpdateDocumentRequirementInput }) =>
      documentRequirementsApi.update(id, input),
    onSuccess: invalidate
  })

  const remove = useMutation({
    mutationFn: (id: string) => documentRequirementsApi.remove(id),
    onSuccess: invalidate
  })

  return { create, update, remove }
}
