export const auditLogKeys = {
  all: ['auditLog'] as const,
  list: () => [...auditLogKeys.all, 'list'] as const
}
