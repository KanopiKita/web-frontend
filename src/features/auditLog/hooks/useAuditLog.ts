'use client'

import { useQuery } from '@tanstack/react-query'

import { auditLogApi } from '../api'
import { auditLogKeys } from '../queryKeys'
import type { AuditFilters } from '../types'

export function useAuditLog(filters: AuditFilters, page: number, limit: number) {
  return useQuery({
    queryKey: auditLogKeys.list(filters, page, limit),
    queryFn: ({ signal }) => auditLogApi.list(filters, page, limit, signal),
    staleTime: 30_000,
    retry: 0
  })
}
