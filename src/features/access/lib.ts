import type { AccessMenuNode, AccessPayload } from './types'

const ALWAYS_ALLOWED_ROUTES = ['/dashboard', '/dashboard/settings/account', '/dashboard/about', '/session-unavailable']
const DETAIL_ROUTE_PREFIXES = ['/dashboard/areas/', '/dashboard/trees/', '/dashboard/surveys/']
const LOCKED_RBAC_ROUTES = ['/dashboard/roles', '/dashboard/permissions', '/dashboard/menus']

function matchesPermission(granted: string, required: string): boolean {
  if (granted === required) return true
  if (granted === '*') return true

  if (granted.endsWith('.*')) {
    return required.startsWith(granted.slice(0, -1))
  }

  return false
}

export function hasPermission(access: AccessPayload | undefined, permission: string): boolean {
  if (!access) return false
  if (access.is_superadmin) return true

  return access.permissions.some(granted => matchesPermission(granted, permission))
}

export function isRouteAllowed(access: AccessPayload | undefined, pathname: string): boolean {
  if (!access) return false

  const cleanPath = pathname.split('?')[0].replace(/\/$/, '') || '/dashboard'

  // Fitur pengelolaan RBAC dikunci untuk semua peran, termasuk admin.
  if (LOCKED_RBAC_ROUTES.some(route => cleanPath === route || cleanPath.startsWith(`${route}/`))) return false

  if (cleanPath === '/dashboard/reports') return hasPermission(access, 'reports.read')

  if (cleanPath === '/' || cleanPath === '/home') return true
  if (ALWAYS_ALLOWED_ROUTES.includes(cleanPath)) return true
  if (access.is_superadmin) return true

  if (cleanPath === '/dashboard/trees/create') {
    return (access.routes.includes('/dashboard/trees') || access.routes.includes(cleanPath)) &&
      (hasPermission(access, 'trees.create') || access.capabilities.includes('tree.register.scoped'))
  }

  if (cleanPath === '/dashboard/master/form-templates/create') {
    return (
      (access.routes.includes('/dashboard/master/form-templates') || access.routes.includes(cleanPath)) &&
      hasPermission(access, 'templates.create')
    )
  }

  const detailPrefix = DETAIL_ROUTE_PREFIXES.find(prefix => cleanPath.startsWith(prefix))
  if (detailPrefix) {
    const remainder = cleanPath.slice(detailPrefix.length)
    if (remainder && !remainder.includes('/') && access.routes.includes(detailPrefix.slice(0, -1))) return true
  }

  return access.routes.includes(cleanPath)
}

export function pruneEmptyMenuGroups(nodes: AccessMenuNode[]): AccessMenuNode[] {
  return nodes.flatMap(node => {
    const children = pruneEmptyMenuGroups(node.children ?? [])

    if (node.type === 'GROUP' && children.length === 0) return []

    return [{ ...node, children }]
  })
}

export function flattenPageMenus(nodes: AccessMenuNode[]): AccessMenuNode[] {
  const result: AccessMenuNode[] = []

  const walk = (items: AccessMenuNode[]) => {
    for (const item of items) {
      if (item.type === 'PAGE' && item.href) result.push(item)
      if (item.children.length) walk(item.children)
    }
  }

  walk(nodes)
  return result
}

export function findPageMenu(nodes: AccessMenuNode[], pathname: string): AccessMenuNode | undefined {
  const cleanPath = pathname.split('?')[0].replace(/\/$/, '') || '/dashboard'

  return flattenPageMenus(nodes)
    .filter(item => item.href)
    .sort((a, b) => (b.href?.length ?? 0) - (a.href?.length ?? 0))
    .find(item => cleanPath === item.href || cleanPath.startsWith(`${item.href}/`))
}

export interface FlatMenuNode {
  node: AccessMenuNode
  depth: number
}

export function flattenMenuTree(nodes: AccessMenuNode[], depth = 0): FlatMenuNode[] {
  return nodes.flatMap(node => [{ node, depth }, ...flattenMenuTree(node.children, depth + 1)])
}

export function findMenuSectionLabel(nodes: AccessMenuNode[], pathname: string): string {
  const cleanPath = pathname.split('?')[0].replace(/\/$/, '') || '/dashboard'

  for (const node of nodes) {
    if (node.type !== 'GROUP') continue

    const contains = (items: AccessMenuNode[]): boolean =>
      items.some(
        item =>
          (item.type === 'PAGE' &&
            item.href &&
            (cleanPath === item.href || cleanPath.startsWith(`${item.href}/`))) ||
          (item.children.length > 0 && contains(item.children))
      )

    if (contains(node.children)) return node.label
  }

  return 'Kanopi Kita Backoffice'
}
