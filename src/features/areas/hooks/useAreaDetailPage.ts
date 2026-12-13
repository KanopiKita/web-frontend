'use client'

import { useQuery, useQueryClient } from '@tanstack/react-query'

import { useTreeInventory } from '@/features/trees'
import { useActiveRole } from '@/libs/rbacConfig'
import { areasApi } from '../api'
import { areaDetailKeys } from '../queryKeys'
import { useAreas } from './useAreas'

export function useAreaDetailPage(areaId: string) {
  const { user, role } = useActiveRole()
  const queryClient = useQueryClient()
  const session = useQuery({
    queryKey: ['areas-session', user.id, role],
    queryFn: areasApi.session,
    enabled: Boolean(user.id)
  })

  const profile = session.data
  const platform = profile?.active_role === 'SUPERADMIN' || Boolean(profile?.capabilities.includes('system.admin'))
  const scope = `${profile?.id}:${profile?.active_org_id}:${profile?.active_role}`
  const actions = useAreas(scope, false, platform)

  const areas = useQuery({
    queryKey: ['areas', 'detail-page', scope],
    queryFn: areasApi.list,
    enabled: Boolean(profile)
  })

  const canReadTrees = Boolean(
    profile && (platform || profile.capabilities.includes('submission.review.scoped'))
  )
  const trees = useTreeInventory(scope, canReadTrees)

  const area = areas.data?.find(item => item.id === areaId) ?? null
  const canReview = platform || Boolean(profile?.capabilities.includes('area.publish'))
  const canPublish = canReview
  const pending = actions.update.isPending || actions.publish.isPending

  const refresh = async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: areaDetailKeys.all(areaId) }),
      areas.refetch(),
      trees.refetch()
    ])
  }

  const reviewLegal = async (status: string) => {
    await actions.update.mutateAsync({ id: areaId, input: { legal_status: status } })
    await refresh()
  }

  const publish = async () => {
    await actions.publish.mutateAsync(areaId)
    await refresh()
  }

  const openDocument = async (documentId: string) => {
    const { url } = await areasApi.document(areaId, documentId)
    const link = document.createElement('a')

    link.href = url
    link.target = '_blank'
    link.rel = 'noopener noreferrer'
    link.click()
  }

  return {
    area,
    trees: trees.data ?? [],
    loading: session.isPending || areas.isPending,
    error: session.error ?? areas.error,
    canReview,
    canPublish,
    pending,
    reviewLegal,
    publish,
    openDocument,
    refetch: async () => {
      await Promise.all([session.refetch(), areas.refetch(), trees.refetch()])
    }
  }
}
