'use client'

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useOptimistic } from '@/hooks/useOptimistic'
import { areasApi } from '../api'
import { areaKeys } from '../queryKeys'
import type { Area, AreaUpdate } from '../types'

export function useAreas(scope: string, enabled: boolean, platform: boolean) {
  const queryClient = useQueryClient()
  const key = areaKeys.list(scope)
  const areas = useQuery({ queryKey: key, queryFn: areasApi.list, enabled })
  const organizations = useQuery({
    queryKey: areaKeys.organizations,
    queryFn: areasApi.organizations,
    enabled: enabled && platform
  })
  const create = useMutation({
    mutationFn: areasApi.create,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: key })
  })
  const update = useOptimistic<Area, Error, AreaUpdate, Area[]>({
    queryKey: key,
    mutationFn: areasApi.update,
    optimisticUpdate: (current, { id, input }) =>
      (current ?? []).map(area =>
        area.id !== id
          ? area
          : {
              ...area,
              name: input.name ?? area.name,
              description: input.description ?? area.description
              // Keep saved geometry stable until the server validates the boundary draft.
            }
      )
  })
  const publish = useMutation({
    mutationFn: areasApi.publish,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: key })
  })
  const remove = useMutation({
    mutationFn: areasApi.remove,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: key })
  })
  return { areas, organizations, create, update, publish, remove }
}
