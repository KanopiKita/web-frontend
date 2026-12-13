'use client'

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import { areasApi } from '../api'
import { areaDetailKeys } from '../queryKeys'
import type { AreaCarbonSummary, AreaContributions, AreaMonitoringSummary, AreaOverview } from '../types'

export function useAreaOverview(areaId: string | null, enabled = true) {
  return useQuery<AreaOverview>({
    queryKey: areaDetailKeys.overview(areaId ?? 'none'),
    queryFn: () => areasApi.overview(areaId as string),
    enabled: Boolean(areaId) && enabled,
    staleTime: 30_000
  })
}

export function useAreaContributions(areaId: string | null, enabled = true) {
  return useQuery<AreaContributions>({
    queryKey: areaDetailKeys.contributions(areaId ?? 'none'),
    queryFn: () => areasApi.contributions(areaId as string),
    enabled: Boolean(areaId) && enabled,
    staleTime: 30_000
  })
}

export function useAreaMonitoring(areaId: string | null, enabled = true) {
  return useQuery<AreaMonitoringSummary>({
    queryKey: areaDetailKeys.monitoring(areaId ?? 'none'),
    queryFn: () => areasApi.monitoring(areaId as string),
    enabled: Boolean(areaId) && enabled,
    staleTime: 30_000
  })
}

export function useAreaCarbon(areaId: string | null, enabled = true) {
  return useQuery<AreaCarbonSummary>({
    queryKey: areaDetailKeys.carbon(areaId ?? 'none'),
    queryFn: () => areasApi.carbon(areaId as string),
    enabled: Boolean(areaId) && enabled,
    staleTime: 30_000
  })
}

export function useAreaMeasurements(areaId: string | null, enabled = true) {
  return useQuery({
    queryKey: areaDetailKeys.measurements(areaId ?? 'none'),
    queryFn: () => areasApi.measurements(areaId as string, { page: 1, limit: 50 }),
    enabled: Boolean(areaId) && enabled,
    staleTime: 15_000
  })
}

export function useAreaDetailMutations(areaId: string | null) {
  const queryClient = useQueryClient()
  const invalidate = () => {
    if (!areaId) return
    queryClient.invalidateQueries({ queryKey: areaDetailKeys.all(areaId) })
  }

  const updateProfile = useMutation({
    mutationFn: (input: Record<string, unknown>) => areasApi.updateProfile(areaId as string, input),
    onSuccess: invalidate
  })

  const createStratum = useMutation({
    mutationFn: (input: Record<string, unknown>) => areasApi.createStratum(areaId as string, input),
    onSuccess: invalidate
  })

  const updateStratum = useMutation({
    mutationFn: ({ stratumId, input }: { stratumId: string; input: Record<string, unknown> }) =>
      areasApi.updateStratum(areaId as string, stratumId, input),
    onSuccess: invalidate
  })

  const deleteStratum = useMutation({
    mutationFn: (stratumId: string) => areasApi.deleteStratum(areaId as string, stratumId),
    onSuccess: invalidate
  })

  const createMeasurement = useMutation({
    mutationFn: (input: Record<string, unknown>) => areasApi.createMeasurement(areaId as string, input),
    onSuccess: invalidate
  })

  return { updateProfile, createStratum, updateStratum, deleteStratum, createMeasurement }
}
