'use client'

import { useQuery } from '@tanstack/react-query'

import { auditLogApi } from '../api'
import { auditLogKeys } from '../queryKeys'

export function useAuditLog() {
  return useQuery({
    queryKey: auditLogKeys.list(),
    queryFn: auditLogApi.list,
    staleTime: 30_000,
    retry: 0
  })
}
