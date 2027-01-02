export type AccessMenuType = 'GROUP' | 'PAGE'

export interface AccessMenuNode {
  id: string
  key: string
  label: string
  href: string | null
  icon: string | null
  type: AccessMenuType
  show_label: boolean
  sort_order: number
  permission: string | null
  children: AccessMenuNode[]
}

export interface AccessRole {
  id: string
  code: string
  name: string
  is_system: boolean
}

export interface AccessUser {
  id: string
  name: string
  email: string
}

export interface AccessPayload {
  user: AccessUser
  roles: AccessRole[]
  role_codes: string[]
  is_superadmin: boolean
  permissions: string[]
  capabilities: string[]
  routes: string[]
  menus: AccessMenuNode[]
  read_only_permission_catalog?: boolean
}

export interface PermissionDto {
  id: string
  code: string
  name: string
  description: string | null
  kind: 'READ' | 'CREATE' | 'UPDATE' | 'DELETE' | 'MANAGE' | 'ACTION' | 'MENU'
  module: string | null
  legacyCodes: string[]
  isSystem: boolean
  createdAt: string
  updatedAt: string
  _count?: {
    roles: number
    menus: number
  }
}

export interface RoleDto {
  id: string
  code: string
  name: string
  description: string | null
  scopeType: string
  isSystem: boolean
  bypassPermissions: boolean
  sortOrder: number
  createdAt: string
  permissions: Array<{
    roleId: string
    permissionId: string
    permission: PermissionDto
  }>
  _count?: {
    userRoles: number
  }
}

export interface MenuDto {
  id: string
  key: string
  label: string
  href: string | null
  icon: string | null
  type: AccessMenuType
  parent_id: string | null
  sort_order: number
  show_label: boolean
  is_active: boolean
  permission: Pick<PermissionDto, 'id' | 'code' | 'name'> | null
  children: MenuDto[]
}

export interface UserRoleDto {
  id: string
  userId: string
  roleId: string
  orgId: string | null
  role: RoleDto
  org: { id: string; name: string } | null
}

export interface UserRolesPayload {
  user: { id: string; name: string; email: string }
  roles: UserRoleDto[]
  organization_role_limit?: 1
  organizations?: Array<{ id: string; name: string }>
  editable?: boolean
}

export interface CreateMenuInput {
  key: string
  label: string
  href?: string | null
  icon?: string | null
  type: AccessMenuType
  parent_id?: string | null
  sort_order?: number
  show_label?: boolean
  is_active?: boolean
  permission_code?: string | null
}

export type UpdateMenuInput = Partial<Omit<CreateMenuInput, 'key'>> & {
  key?: string
}

export interface CreatePermissionInput {
  code: string
  name: string
  description?: string | null
  kind?: PermissionDto['kind']
  module?: string | null
  legacy_codes?: string[]
}

export type UpdatePermissionInput = Partial<Omit<CreatePermissionInput, 'code'>>

export interface CreateRoleInput {
  code: string
  name: string
  description?: string | null
  scope_type?: string
  sort_order?: number
}

export type UpdateRoleInput = Partial<Omit<CreateRoleInput, 'code'>>

export interface SetRolePermissionsInput {
  permission_codes: string[]
}

export interface SetUserRolesInput {
  org_id?: string | null
  role_ids: string[]
}

export interface PermissionFormValues {
  code: string
  name: string
  module: string
  kind: PermissionDto['kind']
  description: string
  legacy_codes: string
}

export interface RoleFormValues {
  code: string
  name: string
  description: string
  scope_type: string
  sort_order: number
}

export interface MenuFormValues {
  key: string
  label: string
  href: string
  icon: string
  type: AccessMenuType
  parent_id: string
  permission_code: string
  sort_order: number
  show_label: boolean
  is_active: boolean
}
