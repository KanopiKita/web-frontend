'use client'

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import { useOptimistic } from '@/hooks/useOptimistic'

import { incidentsApi, type CreateIncidentInput } from '../api'
import { incidentsQueryKeys } from '../queryKeys'
import type { IncidentDto, TriageIncidentInput } from '../types'

export function useIncidentDetail(id: string | null) {
  return useQuery({
    queryKey: incidentsQueryKeys.detail(id),
    queryFn: () => incidentsApi.detail(id ?? ''),
    enabled: Boolean(id)
  })
}

export function useIncidentEvidence(id: string | null) {
  return useQuery({
    queryKey: incidentsQueryKeys.evidence(id),
    queryFn: () => incidentsApi.evidenceUrl(id ?? ''),
    enabled: Boolean(id),
    gcTime: 0,
    retry: false
  })
}

export function useIncidents() {
  const client = useQueryClient()
  const incidentsQuery = useQuery({
    queryKey: incidentsQueryKeys.list(),
    queryFn: incidentsApi.list
  })

  const treesQuery = useQuery({
    queryKey: incidentsQueryKeys.trees(),
    queryFn: incidentsApi.trees,
    staleTime: 60_000
  })

  const createIncident = useOptimistic<IncidentDto, Error, CreateIncidentInput, IncidentDto[]>({
    queryKey: incidentsQueryKeys.list(),
    mutationFn: incidentsApi.create,
    optimisticUpdate: (current, input) => [
      ...(current || []),
      {
        id: `optimistic-${Date.now()}`,
        treeId: input.tree_id,
        description: input.description,
        severity: input.severity,
        status: 'REPORTED',
        createdAt: new Date().toISOString()
      }
    ]
  })

  const triageIncident = useMutation({
    mutationFn: ({ id, input }: { id: string; input: TriageIncidentInput }) => incidentsApi.triage(id, input),
    onSuccess: async (_, { id }) => {
      await Promise.all([
        client.invalidateQueries({ queryKey: incidentsQueryKeys.list() }),
        client.invalidateQueries({ queryKey: incidentsQueryKeys.detail(id) })
      ])
    }
  })

  return {
    incidentsQuery,
    treesQuery,
    createIncident,
    triageIncident
  }
}
