import assert from 'node:assert/strict'
import { afterEach, test } from 'node:test'
import { NextRequest } from 'next/server'
import { proxy } from '../src/proxy'
import { ApiError, apiListRequest, apiRequest, KanopiApi, persistAuthSession } from '../src/libs/apiClient'
import { getPostLoginPath, getSafeRedirectPath } from '../src/libs/authRedirect'

const originalFetch = globalThis.fetch
const apiUrl = process.env.INTERNAL_API_URL
process.env.INTERNAL_API_URL = 'http://backend.test/v1'
afterEach(() => { globalThis.fetch = originalFetch })
process.on('exit', () => { if (apiUrl === undefined) delete process.env.INTERNAL_API_URL; else process.env.INTERNAL_API_URL = apiUrl })
const request = (path: string, token?: string) => new NextRequest(`https://dashboard.test${path}`, { headers: token ? { cookie: `access_token=${token}` } : {} })

test('protected pages without a session redirect to login', async () => {
  const response = await proxy(request('/dashboard/trees'))
  assert.equal(response.status, 307)
  assert.equal(new URL(response.headers.get('location')!).pathname, '/login')
})

test('a fabricated access cookie cannot open protected pages', async () => {
  globalThis.fetch = async () => new Response('{}', { status: 401 })
  const response = await proxy(request('/dashboard/trees', 'fabricated'))
  assert.equal(response.status, 307)
  assert.match(response.headers.get('set-cookie')!, /access_token=;/)
})

test('login page clears a stale access cookie instead of keeping the failed session', async () => {
  globalThis.fetch = async () => new Response('{}', { status: 401 })
  const response = await proxy(request('/login', 'stale-token'))
  assert.equal(response.status, 200)
  assert.match(response.headers.get('set-cookie')!, /access_token=;/)
})

test('backend session validation prevents area owners from opening admin settings', async () => {
  globalThis.fetch = async (url, options) => {
    assert.equal(String(url), 'http://backend.test/v1/me/access')
    assert.equal((options?.headers as Record<string, string>).Authorization, 'Bearer owner-token')
    return Response.json({ data: { is_superadmin: false, routes: ['/dashboard', '/dashboard/trees', '/dashboard/settings/account'] } })
  }
  const response = await proxy(request('/dashboard/settings/system', 'owner-token'))
  assert.equal(response.status, 403)
})

test('verified admin sessions can open protected admin pages', async () => {
  globalThis.fetch = async () => Response.json({ data: { is_superadmin: false, routes: ['/dashboard', '/dashboard/settings/system'] } })
  const response = await proxy(request('/dashboard/settings/system', 'admin-token'))
  assert.equal(response.status, 200)
})

test('Duitku settings are restricted to platform superadmin sessions', async () => {
  for (const role of ['ADMIN', 'AREA_OWNER', 'ADOPTER']) {
    globalThis.fetch = async () => Response.json({ data: { is_superadmin: false, routes: ['/dashboard'] } })
    assert.equal((await proxy(request('/settings/payment-gateway', 'token'))).status, 403)
  }
  globalThis.fetch = async () => Response.json({ data: { is_superadmin: true, routes: [] } })
  assert.equal((await proxy(request('/settings/payment-gateway', 'token'))).status, 200)
})

test('backend downtime does not silently accept unverified sessions', async () => {
  globalThis.fetch = async () => { throw new Error('offline') }
  const response = await proxy(request('/trees?page=2', 'token'))
  assert.equal(response.status, 307)
  const location = new URL(response.headers.get('location')!)
  assert.equal(location.pathname, '/session-unavailable')
  assert.equal(location.searchParams.get('redirect'), '/trees?page=2')
  assert.equal(response.headers.get('set-cookie'), null)
  assert.equal((await proxy(request('/login'))).status, 200)
})

test('session recovery page is accessible without calling the unavailable backend', async () => {
  globalThis.fetch = async () => { throw new Error('Backend must not be called') }
  assert.equal((await proxy(request('/session-unavailable?redirect=/dashboard', 'token'))).status, 200)
  assert.equal((await proxy(request('/session-unavailable'))).status, 200)
  assert.equal(getSafeRedirectPath('/session-unavailable', '/dashboard'), '/dashboard')
  assert.equal(getSafeRedirectPath('//external.example', '/dashboard'), '/dashboard')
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
  await assert.rejects(KanopiApi.getAdminIncidents(), /Anda tidak memiliki izin untuk mengakses data ini\./)
})

test('organization admins keep their identity without gaining platform settings access', async () => {
  globalThis.fetch = async () => Response.json({ data: { is_superadmin: false, routes: ['/dashboard', '/dashboard/trees'] } })
  assert.equal((await proxy(request('/dashboard/trees', 'admin-token'))).status, 200)
  assert.equal((await proxy(request('/dashboard/settings/system', 'admin-token'))).status, 403)
})

test('common accounts land on dashboard and cannot open operational pages', async () => {
  globalThis.fetch = async () => Response.json({ data: { is_superadmin: false, routes: ['/dashboard', '/dashboard/settings/account'] } })
  assert.equal((await proxy(request('/dashboard/settings/account', 'common-token'))).status, 200)
  assert.equal((await proxy(request('/dashboard', 'common-token'))).status, 200)
  assert.equal((await proxy(request('/dashboard/trees', 'common-token'))).status, 403)
  assert.equal((await proxy(request('/onboarding', 'common-token'))).status, 307)
})

test('surveyor web sessions are restricted to their granted routes', async () => {
  globalThis.fetch = async () => Response.json({ data: { is_superadmin: false, routes: ['/dashboard/settings/account'] } })
  assert.equal((await proxy(request('/dashboard/trees', 'surveyor-token'))).status, 403)
  assert.equal((await proxy(request('/dashboard/settings/account', 'surveyor-token'))).status, 200)
})

test('user verification uses verification_status rather than status', async () => {
  globalThis.fetch = async (_url, options) => {
    assert.deepEqual(JSON.parse(String(options?.body)), { verification_status: 'VERIFIED' })
    return Response.json({ data: {} })
  }
  await KanopiApi.verifyUser('user-id', 'VERIFIED')
})

test('membership sends a server role ID, not a role code', async () => {
  globalThis.fetch = async (_url, options) => {
    assert.deepEqual(JSON.parse(String(options?.body)), { role_id: 'role-id', status: 'active' })
    return Response.json({ data: {} })
  }
  await KanopiApi.setOrgMembership('org-id', 'user-id', { role_id: 'role-id', status: 'active' })
})

test('tree registration sends the canonical payload and stable per-action key', async () => {
  const payload = { client_uuid: 'client-id', area_id: 'area', species_id: 'species', lat: 0, lon: 0,
    accuracy_m: 4, initial_health: 'HEALTHY' as const }
  globalThis.fetch = async (_url, options) => {
    assert.deepEqual(JSON.parse(String(options?.body)), payload)
    assert.equal((options?.headers as Record<string, string>)['X-Idempotency-Key'], 'tree-client-id')
    return Response.json({ data: {} })
  }
  await KanopiApi.registerTree(payload)
  await KanopiApi.registerTree(payload)
})

test('API errors preserve HTTP status, domain code, details and request ID', async () => {
  globalThis.fetch = async () => Response.json({ error: { message: 'Conflict', code: 'VERSION_CONFLICT', details: { version: 2 } },
    meta: { request_id: 'request-123' } }, { status: 409 })
  await assert.rejects(apiRequest('/test'), error => {
    assert.ok(error instanceof ApiError)
    assert.equal(error.status, 409)
    assert.equal(error.code, 'VERSION_CONFLICT')
    assert.equal(error.requestId, 'request-123')
    assert.deepEqual(error.details, { version: 2 })
    return true
  })
})

test('list requests retain pagination metadata', async () => {
  globalThis.fetch = async () => Response.json({ data: [{ id: 'one' }], meta: { page: 2, total: 40, limit: 20 }, error: null })
  const result = await apiListRequest<{ id: string }>('/test')
  assert.equal(result.meta?.page, 2)
  assert.equal(result.meta?.total, 40)
  assert.deepEqual(result.data, [{ id: 'one' }])
})

test('admin assignment failures are not masked by invalid fallback endpoints', async () => {
  let calls = 0
  globalThis.fetch = async url => {
    calls++
    assert.match(String(url), /\/admin\/assignments$/)
    return Response.json({ error: { message: 'Forbidden' } }, { status: 403 })
  }
  await assert.rejects(KanopiApi.getAdminAssignments(), /Akses ditolak/)
  assert.equal(calls, 1)
})

test('refresh-token retries preserve the mutation idempotency key', async () => {
  const names = ['window', 'document', 'localStorage'] as const
  const originals = names.map(name => Object.getOwnPropertyDescriptor(globalThis, name))
  const storage = new Map([['access_token', 'old-token'], ['refresh_token', 'refresh-token-long-enough-for-validation']])
  const localApi = {
    getItem: (key: string) => storage.get(key) || null,
    setItem: (key: string, value: string) => storage.set(key, value),
    removeItem: (key: string) => storage.delete(key)
  }
  const sessionApi = { getItem: () => null, setItem: () => {}, removeItem: () => {} }
  Object.defineProperty(globalThis, 'window', { configurable: true, value: {
    location: { hostname: 'localhost', protocol: 'http:' }, localStorage: localApi, sessionStorage: sessionApi
  } })
  Object.defineProperty(globalThis, 'document', { configurable: true, value: { cookie: '' } })
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: localApi })
  const keys: string[] = []
  try {
    globalThis.fetch = async (url, options) => {
      if (String(url).endsWith('/auth/refresh')) return Response.json({ data: { access_token: 'new-token' } })
      const headers = options?.headers as Record<string, string>
      keys.push(headers['X-Idempotency-Key'])
      return keys.length === 1 ? Response.json({}, { status: 401 }) : Response.json({ data: { ok: true } })
    }
    await apiRequest('/test-refresh', { method: 'POST', body: '{}' })
    assert.equal(keys.length, 2)
    assert.ok(keys[0])
    assert.equal(keys[0], keys[1])
  } finally {
    names.forEach((name, index) => {
      if (originals[index]) Object.defineProperty(globalThis, name, originals[index]!)
      else Reflect.deleteProperty(globalThis, name)
    })
  }
})

test('email verification sends the registration token and any demo code', async () => {
  globalThis.fetch = async (url, options) => {
    assert.match(String(url), /\/auth\/verify-email$/)
    assert.equal(options?.method, 'POST')
    assert.deepEqual(JSON.parse(String(options?.body)), { token: 't'.repeat(30), code: '123456' })
    return Response.json({ data: { access_token: 'access', refresh_token: 'refresh', user: { email_verified: true } } })
  }
  const result = await KanopiApi.verifyEmail({ token: 't'.repeat(30), code: '123456' })
  assert.equal(result.user.email_verified, true)
})

test('resending verification requires email and password', async () => {
  globalThis.fetch = async (url, options) => {
    assert.match(String(url), /\/auth\/verification\/resend$/)
    assert.deepEqual(JSON.parse(String(options?.body)), { email: 'user@example.com', password: 'Password123!' })
    return Response.json({ data: { email: 'user@example.com', verification_token: 'new-token' } })
  }
  const result = await KanopiApi.resendVerification({ email: 'user@example.com', password: 'Password123!' })
  assert.equal(result.verification_token, 'new-token')
})

test('login destination follows the effective role from the server', () => {
  assert.equal(getPostLoginPath('SUPERADMIN'), '/dashboard')
  assert.equal(getPostLoginPath('ADMIN'), '/dashboard')
  assert.equal(getPostLoginPath('AREA_OWNER'), '/dashboard')
  assert.equal(getPostLoginPath('ADOPTER'), '/dashboard')
  assert.equal(getPostLoginPath('SURVEYOR'), '/dashboard/settings/account')
  assert.equal(getPostLoginPath('USER'), '/dashboard')
  assert.equal(getPostLoginPath(null), '/dashboard')
})

test('login redirect only accepts internal dashboard paths', () => {
  assert.equal(getSafeRedirectPath('/trees?status=PENDING', '/dashboard'), '/trees?status=PENDING')
  assert.equal(getSafeRedirectPath('/dashboard/settings/account', '/dashboard'), '/dashboard/settings/account')
  assert.equal(getSafeRedirectPath('//evil.example', '/dashboard'), '/dashboard')
  assert.equal(getSafeRedirectPath('https://evil.example', '/dashboard'), '/dashboard')
  assert.equal(getSafeRedirectPath('/\\evil.example', '/dashboard'), '/dashboard')
  assert.equal(getSafeRedirectPath('/login', '/dashboard'), '/dashboard')
  assert.equal(getSafeRedirectPath(undefined, '/dashboard/settings/account'), '/dashboard/settings/account')
})

test('remember me chooses persistent storage and a long-lived cookie', () => {
  const names = ['window', 'document'] as const
  const originals = names.map(name => Object.getOwnPropertyDescriptor(globalThis, name))
  const makeStorage = () => {
    const map = new Map<string, string>()
    return {
      map,
      getItem: (key: string) => map.get(key) ?? null,
      setItem: (key: string, value: string) => { map.set(key, value) },
      removeItem: (key: string) => { map.delete(key) }
    }
  }
  const local = makeStorage()
  const session = makeStorage()
  const cookies: string[] = []
  Object.defineProperty(globalThis, 'window', { configurable: true, value: {
    location: { hostname: 'localhost', protocol: 'http:' }, localStorage: local, sessionStorage: session
  } })
  Object.defineProperty(globalThis, 'document', { configurable: true, value: {
    get cookie() { return cookies[cookies.length - 1] ?? '' },
    set cookie(value: string) { cookies.push(value) }
  } })

  try {
    persistAuthSession({ access_token: 'persistent-token', refresh_token: 'persistent-refresh' }, true)
    assert.equal(local.getItem('access_token'), 'persistent-token')
    assert.equal(session.getItem('access_token'), null)
    assert.match(cookies.at(-1)!, /max-age=3600/)

    persistAuthSession({ access_token: 'session-token', refresh_token: 'session-refresh' }, false)
    assert.equal(session.getItem('access_token'), 'session-token')
    assert.equal(local.getItem('access_token'), null)
    assert.equal(session.getItem('refresh_token'), 'session-refresh')
    assert.doesNotMatch(cookies.at(-1)!, /max-age/)
  } finally {
    names.forEach((name, index) => {
      if (originals[index]) Object.defineProperty(globalThis, name, originals[index]!)
      else Reflect.deleteProperty(globalThis, name)
    })
  }
})
