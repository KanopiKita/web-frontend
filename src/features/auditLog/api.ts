import { apiClient } from '@/libs/api'
import type { ApiPaginated } from '@/libs/api'

import { toAuditQuery } from './lib'
import type { AuditEventDto, AuditFilters } from './types'

export const auditLogApi = {
  list(filters: AuditFilters, page: number, limit: number, signal: AbortSignal): Promise<ApiPaginated<AuditEventDto>> {
    return apiClient.getPaginated<AuditEventDto>('/admin/audit-log', { params: { ...toAuditQuery(filters), page, limit }, signal })
  },

  exportRows(filters: AuditFilters): Promise<AuditEventDto[]> {
    return apiClient.get<AuditEventDto[]>('/admin/audit-log/export', { params: toAuditQuery(filters) })
  }
}
