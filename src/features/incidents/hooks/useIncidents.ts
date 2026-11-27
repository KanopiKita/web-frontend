'use client'

import { useQuery } from '@tanstack/react-query'

import { useOptimistic } from '@/hooks/useOptimistic'

import { incidentsApi, type CreateIncidentInput, type TriageIncidentInput } from '../api'
import { isActiveSurveyor, toSurveyorOption } from '../lib'
import { incidentsQueryKeys } from '../queryKeys'
import type { IncidentDto } from '../types'

export function useIncidents() {
  const incidentsQuery = useQuery({
    queryKey: incidentsQueryKeys.list(),
    queryFn: incidentsApi.list
  })

  const treesQuery = useQuery({
    queryKey: incidentsQueryKeys.trees(),
    queryFn: incidentsApi.trees,
    staleTime: 60_000
  })

  const surveyorsQuery = useQuery({
    queryKey: incidentsQueryKeys.surveyors(),
    queryFn: incidentsApi.surveyors,
    select: users => users.filter(isActiveSurveyor).map(toSurveyorOption)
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

  const triageIncident = useOptimistic<
    IncidentDto,
    Error,
    { id: string; input: TriageIncidentInput },
    IncidentDto[]
  >({
    queryKey: incidentsQueryKeys.list(),
    mutationFn: ({ id, input }) => incidentsApi.triage(id, input),
    optimisticUpdate: (current, { id, input }) =>
      (current || []).map(incident =>
        incident.id === id ? { ...incident, status: input.status } : incident
      )
  })

  return {
    incidentsQuery,
    treesQuery,
    surveyorsQuery,
    createIncident,
    triageIncident
  }
}
