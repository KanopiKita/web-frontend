'use client'

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import { adoptionPackagesApi } from '../api'
import { packageKeys } from '../queryKeys'
import type { PackageInput } from '../types'

export function useAdoptionPackages() {
  return useQuery({
    queryKey: packageKeys.list(),
    queryFn: () => adoptionPackagesApi.list(),
    staleTime: 30_000
  })
}

export function useAdoptionPackageMutations() {
  const queryClient = useQueryClient()
  const invalidate = () => queryClient.invalidateQueries({ queryKey: packageKeys.all })

  const create = useMutation({
    mutationFn: (input: PackageInput) => adoptionPackagesApi.create(input),
    onSuccess: invalidate
  })
  const update = useMutation({
    mutationFn: ({ id, input }: { id: string; input: Partial<PackageInput> }) =>
      adoptionPackagesApi.update(id, input),
    onSuccess: invalidate
  })
  const remove = useMutation({
    mutationFn: (id: string) => adoptionPackagesApi.remove(id),
    onSuccess: invalidate
  })
  const reorder = useMutation({
    mutationFn: (items: Array<{ id: string; sort_order: number }>) => adoptionPackagesApi.reorder(items),
    onSuccess: invalidate
  })

  return { create, update, remove, reorder }
}
