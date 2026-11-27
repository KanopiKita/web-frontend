import assert from 'node:assert/strict'
import { afterEach, test } from 'node:test'
import { NextRequest } from 'next/server'
import { middleware } from '../src/middleware'
import { KanopiApi } from '../src/libs/apiClient'

const originalFetch = globalThis.fetch
const apiUrl = process.env.INTERNAL_API_URL
process.env.INTERNAL_API_URL = 'http://backend.test/v1'
afterEach(() => { globalThis.fetch = originalFetch })
process.on('exit', () => { if (apiUrl === undefined) delete process.env.INTERNAL_API_URL; else process.env.INTERNAL_API_URL = apiUrl })
const request = (path: string, token?: string) => new NextRequest(`https://dashboard.test${path}`, { headers: token ? { cookie: `access_token=${token}` } : {} })

test('protected pages without a session redirect to login', async () => {
  const response = await middleware(request('/trees'))
  assert.equal(response.status, 307)
  assert.equal(new URL(response.headers.get('location')!).pathname, '/login')
})

test('a fabricated access cookie cannot open protected pages', async () => {
  globalThis.fetch = async () => new Response('{}', { status: 401 })
  const response = await middleware(request('/trees', 'fabricated'))
  assert.equal(response.status, 307)
  assert.match(response.headers.get('set-cookie')!, /access_token=;/)
})

test('backend session validation prevents area owners from opening admin settings', async () => {
  globalThis.fetch = async (url, options) => {
    assert.equal(String(url), 'http://backend.test/v1/me')
    assert.equal((options?.headers as Record<string, string>).Authorization, 'Bearer owner-token')
    return Response.json({ data: { active_role: 'AREA_OWNER' } })
  }
  const response = await middleware(request('/settings/system', 'owner-token'))
  assert.equal(response.status, 403)
})

test('verified admin sessions can open protected admin pages', async () => {
  globalThis.fetch = async () => Response.json({ data: { active_role: 'SUPERADMIN' } })
  const response = await middleware(request('/settings/system', 'admin-token'))
  assert.equal(response.status, 200)
})

test('backend downtime does not silently accept unverified sessions', async () => {
  globalThis.fetch = async () => { throw new Error('offline') }
  assert.equal((await middleware(request('/trees', 'token'))).status, 503)
  assert.equal((await middleware(request('/login'))).status, 200)
})

test('tree availability uses the backend adoption_status contract', async () => {
  globalThis.fetch = async (_url, options) => {
    assert.deepEqual(JSON.parse(String(options?.body)), { adoption_status: 'ELIGIBLE' })
    assert.equal(options?.method, 'PATCH')
    assert.ok((options?.headers as Record<string, string>)['X-Idempotency-Key'])
    return Response.json({ data: { adoptionStatus: 'ELIGIBLE' } })
  }
  await KanopiApi.updateTreeAvailability('tree-id', 'ELIGIBLE')
})

test('incident API failures remain errors instead of empty success responses', async () => {
  globalThis.fetch = async () => Response.json({ error: { message: 'Access denied' } }, { status: 403 })
  await assert.rejects(KanopiApi.getAdminIncidents(), /Access denied/)
})
