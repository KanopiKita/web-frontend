'use client'

import { useMutation, useQuery } from '@tanstack/react-query'

import { systemSettingsApi } from '../api'
import { systemSettingsKeys } from '../queryKeys'

async function measureHealthLatency(): Promise<number> {
  const start = performance.now()

  await systemSettingsApi.checkHealth()

  return Math.round(performance.now() - start)
}

export function useSystemHealth() {
  return useQuery({
    queryKey: systemSettingsKeys.health(),
    queryFn: measureHealthLatency,

    // A forced check should always hit the network and never retry silently.
    staleTime: 0,
    refetchOnWindowFocus: false,
    retry: false
  })
}

export function useReconcilePayment() {
  return useMutation({ mutationFn: systemSettingsApi.reconcilePayment })
}
