'use client'

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import { rbacApi } from '../api'
import { accessQueryKeys, rbacQueryKeys } from '../queryKeys'
import type {
  CreateMenuInput,
  CreatePermissionInput,
  CreateRoleInput,
  SetRolePermissionsInput,
  SetUserRolesInput,
  UpdateMenuInput,
  UpdatePermissionInput,
  UpdateRoleInput
} from '../types'

export function useMenusQuery() {
  return useQuery({
    queryKey: rbacQueryKeys.menus(),
    queryFn: () => rbacApi.listMenus(),
    staleTime: 30_000
  })
}

export function usePermissionsQuery() {
  return useQuery({
    queryKey: rbacQueryKeys.permissions(),
    queryFn: () => rbacApi.listPermissions(),
    staleTime: 30_000
  })
}

export function useRolesQuery() {
  return useQuery({
    queryKey: rbacQueryKeys.roles(),
    // Endpoint khusus manajemen pengguna; halaman RBAC penuh sudah dikunci.
    queryFn: () => rbacApi.listAssignableRoles(),
    staleTime: 30_000
  })
}

export function useUserRolesQuery(userId: string | null) {
  return useQuery({
    queryKey: rbacQueryKeys.userRoles(userId ?? 'none'),
    queryFn: () => rbacApi.getUserRoles(userId as string),
    enabled: Boolean(userId),
    staleTime: 15_000
  })
}

function useRbacInvalidator() {
  const queryClient = useQueryClient()

  return () => {
    queryClient.invalidateQueries({ queryKey: rbacQueryKeys.all })
    queryClient.invalidateQueries({ queryKey: accessQueryKeys.all })
  }
}

export function useMenuMutations() {
  const invalidate = useRbacInvalidator()
  const create = useMutation({
    mutationFn: (input: CreateMenuInput) => rbacApi.createMenu(input),
    onSuccess: invalidate
  })
  const update = useMutation({
    mutationFn: ({ id, input }: { id: string; input: UpdateMenuInput }) => rbacApi.updateMenu(id, input),
    onSuccess: invalidate
  })
  const remove = useMutation({
    mutationFn: (id: string) => rbacApi.deleteMenu(id),
    onSuccess: invalidate
  })

  return { create, update, remove }
}

export function usePermissionMutations() {
  const invalidate = useRbacInvalidator()
  const create = useMutation({
    mutationFn: (input: CreatePermissionInput) => rbacApi.createPermission(input),
    onSuccess: invalidate
  })
  const update = useMutation({
    mutationFn: ({ id, input }: { id: string; input: UpdatePermissionInput }) => rbacApi.updatePermission(id, input),
    onSuccess: invalidate
  })
  const remove = useMutation({
    mutationFn: (id: string) => rbacApi.deletePermission(id),
    onSuccess: invalidate
  })

  return { create, update, remove }
}

export function useRoleMutations() {
  const invalidate = useRbacInvalidator()
  const create = useMutation({
    mutationFn: (input: CreateRoleInput) => rbacApi.createRole(input),
    onSuccess: invalidate
  })
  const update = useMutation({
    mutationFn: ({ id, input }: { id: string; input: UpdateRoleInput }) => rbacApi.updateRole(id, input),
    onSuccess: invalidate
  })
  const remove = useMutation({
    mutationFn: (id: string) => rbacApi.deleteRole(id),
    onSuccess: invalidate
  })
  const setPermissions = useMutation({
    mutationFn: ({ id, input }: { id: string; input: SetRolePermissionsInput }) => rbacApi.setRolePermissions(id, input),
    onSuccess: invalidate
  })

  return { create, update, remove, setPermissions }
}

export function useUserRoleMutation() {
  const invalidate = useRbacInvalidator()
  return useMutation({
    mutationFn: ({ userId, input }: { userId: string; input: SetUserRolesInput }) => rbacApi.setUserRoles(userId, input),
    onSuccess: invalidate
  })
}
