'use client'

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import { formTemplatesApi } from '../api'
import { formTemplateKeys } from '../queryKeys'
import type { CreateFormTemplateInput } from '../types'

export function useFormTemplatesList() {
  return useQuery({
    queryKey: formTemplateKeys.list(),
    queryFn: () => formTemplatesApi.list(),
    staleTime: 30_000
  })
}

export function useFormTemplateMutations() {
  const queryClient = useQueryClient()
  const invalidate = () => queryClient.invalidateQueries({ queryKey: formTemplateKeys.all })

  const create = useMutation({
    mutationFn: (input: CreateFormTemplateInput) => formTemplatesApi.create(input),
    onSuccess: invalidate
  })

  return { create }
}
