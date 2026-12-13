'use client'

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import { adoptionsApi } from '../api'
import { filterEligibleTrees } from '../lib'
import { adoptionKeys } from '../queryKeys'
import type { AdoptionTreeDto } from '../types'

export function useAdoptions() {
  const queryClient = useQueryClient()

  const refetchAdoptions = () => queryClient.invalidateQueries({ queryKey: adoptionKeys.all })

  const packagesQuery = useQuery({
    queryKey: adoptionKeys.packages,
    queryFn: adoptionsApi.packages
  })

  const eligibleTreesQuery = useQuery({
    queryKey: adoptionKeys.eligibleTrees,
    queryFn: adoptionsApi.trees,
    select: (trees: AdoptionTreeDto[]) => filterEligibleTrees(trees)
  })

  const ordersQuery = useQuery({
    queryKey: adoptionKeys.orders,
    queryFn: adoptionsApi.orders
  })

  const createOrder = useMutation({
    mutationFn: adoptionsApi.createOrder,
    onSuccess: () => refetchAdoptions()
  })

  const reconcileOrder = useMutation({
    mutationFn: adoptionsApi.reconcile,
    onSuccess: () => refetchAdoptions()
  })

  return { packagesQuery, eligibleTreesQuery, ordersQuery, createOrder, reconcileOrder }
}
