import assert from 'node:assert/strict'
import { test } from 'node:test'

import { hasPermission, isRouteAllowed } from '../src/features/access/lib'
import type { AccessPayload } from '../src/features/access/types'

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

test('superadmin can access every permission and route', () => {
  const value = access({ is_superadmin: true, permissions: ['*'], routes: [] })

  assert.equal(hasPermission(value, 'roles.delete'), true)
  assert.equal(isRouteAllowed(value, '/dashboard/menus'), true)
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
  assert.equal(isRouteAllowed(value, '/dashboard/trees/create'), true)
})

test('account and about pages stay reachable to avoid lockout', () => {
  const value = access({ routes: [] })

  assert.equal(isRouteAllowed(value, '/dashboard/settings/account'), true)
  assert.equal(isRouteAllowed(value, '/dashboard/about'), true)
  assert.equal(isRouteAllowed(value, '/dashboard/trees'), false)
})
