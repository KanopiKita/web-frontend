export const accessQueryKeys = {
  all: ['access'] as const,
  me: () => [...accessQueryKeys.all, 'me'] as const
}

export const rbacQueryKeys = {
  all: ['rbac'] as const,
  menus: () => [...rbacQueryKeys.all, 'menus'] as const,
  permissions: () => [...rbacQueryKeys.all, 'permissions'] as const,
  roles: () => [...rbacQueryKeys.all, 'roles'] as const,
  userRoles: (userId: string) => [...rbacQueryKeys.all, 'user-roles', userId] as const
}
