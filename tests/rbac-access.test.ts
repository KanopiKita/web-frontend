import assert from 'node:assert/strict'
import { test } from 'node:test'

import { hasPermission, isRouteAllowed, pruneEmptyMenuGroups } from '../src/features/access/lib'
import type { AccessMenuNode, AccessPayload } from '../src/features/access/types'

const access = (overrides: Partial<AccessPayload> = {}): AccessPayload => ({
  user: { id: 'u1', name: 'User', email: 'user@example.com' },
  roles: [{ id: 'r1', code: 'AREA_OWNER', name: 'Area Owner', is_system: false }],
  role_codes: ['AREA_OWNER'],
  is_superadmin: false,
  permissions: ['areas.read', 'users.read', 'users.create'],
  capabilities: [],
  routes: ['/dashboard', '/dashboard/users', '/dashboard/areas', '/dashboard/trees'],
  menus: [],
  ...overrides
})

test('superadmin can access permissions and routes but RBAC management pages stay locked', () => {
  const value = access({ is_superadmin: true, permissions: ['*'], routes: [] })

  assert.equal(hasPermission(value, 'roles.delete'), true)
  assert.equal(isRouteAllowed(value, '/dashboard/users'), true)
  assert.equal(isRouteAllowed(value, '/dashboard/menus'), false)
  assert.equal(isRouteAllowed(value, '/dashboard/roles'), false)
  assert.equal(isRouteAllowed(value, '/dashboard/permissions'), false)
})

test('wildcard module permission matches actions in that module', () => {
  const value = access({ permissions: ['users.*'] })

  assert.equal(hasPermission(value, 'users.delete'), true)
  assert.equal(hasPermission(value, 'areas.delete'), false)
})

test('menu route access uses exact matches so dashboard does not imply nested admin pages', () => {
  const value = access()

  assert.equal(isRouteAllowed(value, '/dashboard'), true)
  assert.equal(isRouteAllowed(value, '/dashboard/users'), true)
  assert.equal(isRouteAllowed(value, '/dashboard/roles'), false)
  assert.equal(isRouteAllowed(value, '/dashboard/areas'), true)
  assert.equal(isRouteAllowed(value, '/dashboard/areas/123'), true)
  assert.equal(isRouteAllowed(value, '/dashboard/areas/123/edit'), false)
  assert.equal(isRouteAllowed(value, '/dashboard/trees/create'), false)
  assert.equal(isRouteAllowed(access({ permissions: ['trees.create'] }), '/dashboard/trees/create'), true)
})

test('form template create page requires the template create permission', () => {
  const readOnly = access({
    permissions: ['templates.read'],
    routes: ['/dashboard', '/dashboard/master/form-templates']
  })

  assert.equal(isRouteAllowed(readOnly, '/dashboard/master/form-templates'), true)
  assert.equal(isRouteAllowed(readOnly, '/dashboard/master/form-templates/create'), false)
  assert.equal(isRouteAllowed(access({ ...readOnly, permissions: ['templates.read', 'templates.create'] }), '/dashboard/master/form-templates/create'), true)
  assert.equal(isRouteAllowed(access({ is_superadmin: true, permissions: ['*'], routes: [] }), '/dashboard/master/form-templates/create'), true)
})

test('read-only evaluators can open granted pages without gaining create or RBAC access', () => {
  const value = access({
    role_codes: ['EVALUATOR'],
    permissions: ['areas.read', 'trees.read', 'reports.read'],
    routes: ['/dashboard', '/dashboard/areas', '/dashboard/trees', '/dashboard/reports']
  })

  assert.equal(isRouteAllowed(value, '/dashboard/areas/123'), true)
  assert.equal(isRouteAllowed(value, '/dashboard/trees/123'), true)
  assert.equal(isRouteAllowed(value, '/dashboard/reports'), true)
  assert.equal(isRouteAllowed(value, '/dashboard/trees/create'), false)
  assert.equal(isRouteAllowed(value, '/dashboard/roles'), false)
  assert.equal(hasPermission(value, 'areas.update'), false)
  assert.equal(hasPermission(value, 'trees.publish'), false)
  assert.equal(isRouteAllowed({ ...value, permissions: ['areas.read', 'trees.read'] }, '/dashboard/reports'), false)
})

test('account and about pages stay reachable to avoid lockout', () => {
  const value = access({ routes: [] })

  assert.equal(isRouteAllowed(value, '/dashboard/settings/account'), true)
  assert.equal(isRouteAllowed(value, '/dashboard/about'), true)
  assert.equal(isRouteAllowed(value, '/dashboard/trees'), false)
})

test('empty menu groups are pruned so new users do not see blank sections', () => {
  const page = (key: string, children: AccessMenuNode[] = []): AccessMenuNode => ({
    id: key,
    key,
    label: key,
    href: `/dashboard/${key}`,
    icon: null,
    type: 'PAGE',
    show_label: false,
    sort_order: 0,
    permission: null,
    children
  })
  const group = (key: string, children: AccessMenuNode[]): AccessMenuNode => ({
    ...page(key, children),
    href: null,
    type: 'GROUP',
    show_label: true
  })

  const menus = [
    page('dashboard'),
    group('group.empty', []),
    group('group.conservation', [group('group.nested-empty', [])]),
    group('group.settings', [page('account'), page('about')])
  ]

  const pruned = pruneEmptyMenuGroups(menus)

  assert.deepEqual(
    pruned.map(item => item.key),
    ['dashboard', 'group.settings']
  )
  assert.deepEqual(
    pruned.find(item => item.key === 'group.settings')?.children.map(item => item.key),
    ['account', 'about']
  )
})
