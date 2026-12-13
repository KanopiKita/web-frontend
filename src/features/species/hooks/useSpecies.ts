'use client'

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import { speciesApi } from '../api'
import { speciesKeys } from '../queryKeys'
import type { CreateSpeciesInput, UpdateSpeciesInput } from '../types'

export function useSpeciesList() {
  return useQuery({
    queryKey: speciesKeys.list(),
    queryFn: () => speciesApi.list(),
    staleTime: 30_000
  })
}

export function useSpeciesMutations() {
  const queryClient = useQueryClient()
  const invalidate = () => queryClient.invalidateQueries({ queryKey: speciesKeys.all })

  const create = useMutation({
    mutationFn: (input: CreateSpeciesInput) => speciesApi.create(input),
    onSuccess: invalidate
  })
  const update = useMutation({
    mutationFn: ({ id, input }: { id: string; input: UpdateSpeciesInput }) => speciesApi.update(id, input),
    onSuccess: invalidate
  })
  const remove = useMutation({
    mutationFn: (id: string) => speciesApi.remove(id),
    onSuccess: invalidate
  })

  return { create, update, remove }
}
