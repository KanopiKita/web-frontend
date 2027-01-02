import type { AuditFilters } from './types'

export const auditLogKeys = {
  all: ['auditLog'] as const,
  list: (filters: AuditFilters, page: number, limit: number) => [...auditLogKeys.all, 'list', filters, page, limit] as const
}
