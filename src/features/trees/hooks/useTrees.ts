'use client'

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useActiveRole } from '@/libs/rbacConfig'
import { useCan } from '@/features/access/hooks/useAccess'
import { useOptimistic } from '@/hooks/useOptimistic'
import { treesApi } from '../api'
import { treeKeys } from '../queryKeys'
import type { TreeRecord, TreeEditInput, TreeBulkInput } from '../types'

export function useTreeInventory(scope: string, enabled: boolean) {
  return useQuery({
    queryKey: treeKeys.list(scope),
    queryFn: treesApi.list,
    enabled,
    staleTime: 30000,
    refetchInterval: 240000
  })
}
export function useTreeWorkspace() {
  const { user, role } = useActiveRole()
  const can = useCan()
  const session = useQuery({
    queryKey: ['tree-session', user.id, role],
    queryFn: treesApi.session,
    enabled: Boolean(user.id)
  })
  const profile = session.data
  const canRead = Boolean(
    profile && (can('trees.read') || can('submission.review.scoped') || profile.capabilities.includes('submission.review.scoped'))
  )
  const canCreate = Boolean(
    profile && (can('trees.create') || can('tree.register.scoped') || profile.capabilities.includes('tree.register.scoped'))
  )
  const canReview = Boolean(
    profile && (can('trees.publish') || can('tree.publish') || profile.capabilities.includes('tree.publish'))
  )
  const canAvailability = Boolean(
    profile && (can('trees.availability.manage') || can('tree.availability.manage') || profile.capabilities.includes('tree.availability.manage'))
  )
  const scope = `${profile?.id}:${profile?.active_org_id}:${profile?.active_role}`
  const trees = useTreeInventory(scope, canRead)
  const areas = useQuery({ queryKey: treeKeys.areas(scope), queryFn: treesApi.areas, enabled: canCreate })
  const species = useQuery({ queryKey: treeKeys.species, queryFn: treesApi.species, enabled: canCreate })
  const templates = useQuery({ queryKey: treeKeys.templates, queryFn: treesApi.templates, enabled: canCreate })
  const client = useQueryClient()
  const refresh = async () => {
    await Promise.all([
      client.invalidateQueries({ queryKey: treeKeys.all }),
      client.invalidateQueries({ queryKey: ['areas'] })
    ])
  }
  const create = useMutation({ mutationFn: treesApi.create, onSuccess: refresh })
  const bulkCreate = useMutation({ mutationFn: (input: TreeBulkInput) => treesApi.bulkCreate(input), onSuccess: refresh })
  const update = useOptimistic<TreeRecord, Error, { id: string; data: TreeEditInput }, TreeRecord[]>({
    queryKey: treeKeys.list(scope),
    mutationFn: treesApi.update,
    optimisticUpdate: (current, { id, data }) =>
      (current ?? []).map(tree =>
        tree.id === id
          ? {
              ...tree,
              adoption_price: data.adoption_price !== undefined ? data.adoption_price : tree.adoption_price,
              barcodeUid: data.barcode_uid !== undefined ? data.barcode_uid : tree.barcodeUid
            }
          : tree
      )
  })
  const remove = useMutation({ mutationFn: treesApi.remove, onSuccess: refresh })
  const review = useMutation({ mutationFn: treesApi.review, onSuccess: refresh })
  const publish = useMutation({ mutationFn: treesApi.publish, onSuccess: refresh })
  const availability = useMutation({ mutationFn: treesApi.availability, onSuccess: refresh })
  return {
    session,
    profile,
    scope,
    canRead,
    canCreate,
    canReview,
    canAvailability,
    trees,
    areas,
    species,
    templates,
    create,
    bulkCreate,
    update,
    remove,
    review,
    publish,
    availability
  }
}
