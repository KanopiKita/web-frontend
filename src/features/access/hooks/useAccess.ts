'use client'

import { useQuery } from '@tanstack/react-query'

import { accessApi } from '../api'
import { hasPermission } from '../lib'
import { accessQueryKeys } from '../queryKeys'
import type { AccessPayload } from '../types'

export function useAccessQuery() {
  return useQuery<AccessPayload>({
    queryKey: accessQueryKeys.me(),
    queryFn: () => accessApi.me(),
    staleTime: 5 * 60_000,
    gcTime: 30 * 60_000,
    refetchOnWindowFocus: true,
    retry: 0
  })
}

export function useAccess() {
  const query = useAccessQuery()

  return {
    access: query.data,
    isLoading: query.isPending,
    isError: query.isError,
    error: query.error,
    refetch: query.refetch
  }
}

export function useCan() {
  const { access } = useAccess()

  return (permission: string) => hasPermission(access, permission)
}
