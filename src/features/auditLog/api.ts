import { apiClient } from '@/libs/api'

import type { AuditEventDto } from './types'

export const auditLogApi = {
  list(): Promise<AuditEventDto[]> {
    return apiClient.get<AuditEventDto[]>('/admin/audit-log')
  }
}
