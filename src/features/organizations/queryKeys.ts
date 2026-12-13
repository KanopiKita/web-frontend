export const organizationsQueryKeys = {
  all: ['organizations'] as const,
  list: () => [...organizationsQueryKeys.all, 'list'] as const,
  members: (organizationId: string) => [...organizationsQueryKeys.all, 'members', organizationId] as const,
  userOptions: () => [...organizationsQueryKeys.all, 'user-options'] as const
}
