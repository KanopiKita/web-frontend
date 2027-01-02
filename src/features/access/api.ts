import { apiClient } from '@/libs/api'

import type {
  AccessPayload,
  CreateMenuInput,
  CreatePermissionInput,
  CreateRoleInput,
  MenuDto,
  PermissionDto,
  RoleDto,
  SetRolePermissionsInput,
  SetUserRolesInput,
  UpdateMenuInput,
  UpdatePermissionInput,
  UpdateRoleInput,
  UserRolesPayload
} from './types'

export const accessApi = {
  me(): Promise<AccessPayload> {
    return apiClient.get<AccessPayload>('/me/access')
  }
}

export const rbacApi = {
  listMenus(): Promise<MenuDto[]> {
    return apiClient.get<MenuDto[]>('/admin/rbac/menus')
  },

  createMenu(input: CreateMenuInput): Promise<MenuDto> {
    return apiClient.post<MenuDto, CreateMenuInput>('/admin/rbac/menus', input)
  },

  updateMenu(id: string, input: UpdateMenuInput): Promise<MenuDto> {
    return apiClient.patch<MenuDto, UpdateMenuInput>(`/admin/rbac/menus/${encodeURIComponent(id)}`, input)
  },

  deleteMenu(id: string): Promise<{ id: string }> {
    return apiClient.delete<{ id: string }>(`/admin/rbac/menus/${encodeURIComponent(id)}`)
  },

  reorderMenus(items: Array<{ id: string; parent_id?: string | null; sort_order: number }>): Promise<MenuDto[]> {
    return apiClient.patch<MenuDto[], { items: typeof items }>('/admin/rbac/menus/reorder', { items })
  },

  listPermissions(): Promise<PermissionDto[]> {
    return apiClient.get<PermissionDto[]>('/admin/rbac/permissions')
  },

  createPermission(input: CreatePermissionInput): Promise<PermissionDto> {
    return apiClient.post<PermissionDto, CreatePermissionInput>('/admin/rbac/permissions', input)
  },

  updatePermission(id: string, input: UpdatePermissionInput): Promise<PermissionDto> {
    return apiClient.patch<PermissionDto, UpdatePermissionInput>(
      `/admin/rbac/permissions/${encodeURIComponent(id)}`,
      input
    )
  },

  deletePermission(id: string): Promise<{ id: string }> {
    return apiClient.delete<{ id: string }>(`/admin/rbac/permissions/${encodeURIComponent(id)}`)
  },

  listRoles(): Promise<RoleDto[]> {
    return apiClient.get<RoleDto[]>('/admin/rbac/roles')
  },

  listAssignableRoles(): Promise<RoleDto[]> {
    return apiClient.get<RoleDto[]>('/admin/rbac/assignable-roles')
  },

  createRole(input: CreateRoleInput): Promise<RoleDto> {
    return apiClient.post<RoleDto, CreateRoleInput>('/admin/rbac/roles', input)
  },

  updateRole(id: string, input: UpdateRoleInput): Promise<RoleDto> {
    return apiClient.patch<RoleDto, UpdateRoleInput>(`/admin/rbac/roles/${encodeURIComponent(id)}`, input)
  },

  deleteRole(id: string): Promise<{ id: string }> {
    return apiClient.delete<{ id: string }>(`/admin/rbac/roles/${encodeURIComponent(id)}`)
  },

  setRolePermissions(id: string, input: SetRolePermissionsInput): Promise<RoleDto> {
    return apiClient.put<RoleDto, SetRolePermissionsInput>(
      `/admin/rbac/roles/${encodeURIComponent(id)}/permissions`,
      input
    )
  },

  getUserRoles(userId: string): Promise<UserRolesPayload> {
    return apiClient.get<UserRolesPayload>(`/admin/rbac/users/${encodeURIComponent(userId)}/roles`)
  },

  setUserRoles(userId: string, input: SetUserRolesInput): Promise<UserRolesPayload> {
    return apiClient.put<UserRolesPayload, SetUserRolesInput>(
      `/admin/rbac/users/${encodeURIComponent(userId)}/roles`,
      input
    )
  }
}
