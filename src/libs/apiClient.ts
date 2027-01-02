import type {
  KanopiUser,
  KanopiArea,
  KanopiTree,
  KanopiSpecies,
  KanopiSubmission,
  KanopiIncident,
  KanopiAssignment,
  KanopiAdoptionPackage,
  KanopiOrganization,
  DashboardAggregates
} from '@/types/kanopiTypes'
import { clearStoredAuth, getStoredAuth, isPersistentSession, persistAuthSession } from '@/libs/auth/session'
import { toIndonesianMessage } from '@/libs/errors/id'

export {
  getStoredAuth,
  isPersistentSession,
  persistAuthSession,
  setAuthCookie
} from '@/libs/auth/session'

export function getApiBaseUrl(): string {
  if (typeof window !== 'undefined') {
    if (window.location.hostname !== 'localhost' && window.location.hostname !== '127.0.0.1') {
      return '/v1'
    }
  }
  return process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000/v1'
}

export interface ApiResponse<T = unknown> {
  data: T
  meta?: {
    request_id?: string
    server_time?: string
    page?: number
    limit?: number
    total?: number
    total_pages?: number
    next_cursor?: string | null
  }
  error?: {
    code: string
    message: string
    details?: unknown
  }
}

export interface ApiRequestOptions extends RequestInit {
  token?: string
  _retry?: boolean
  skipCache?: boolean
  preserveEnvelope?: boolean
}

export class ApiError extends Error {
  constructor(message: string, public status: number, public code?: string,
    public details?: unknown, public requestId?: string) {
    super(message)
    this.name = 'ApiError'
  }
}

const CACHE_TTL_MS = 12_000
const getCache = new Map<string, { timestamp: number; data: unknown }>()
const inflightRequests = new Map<string, Promise<unknown>>()
let refreshPromise: Promise<string | null> | null = null

export function clearAuthSession() {
  clearStoredAuth()
  getCache.clear()
}

async function rotateAccessToken(): Promise<string | null> {
  if (typeof window === 'undefined') return null
  if (refreshPromise) return refreshPromise

  refreshPromise = (async () => {
    try {
      const baseUrl = getApiBaseUrl().replace(/\/$/, '')
      const storedRefresh = getStoredAuth('refresh_token')
      const remember = isPersistentSession()

      if (storedRefresh && storedRefresh.length >= 20) {
        const res = await fetch(`${baseUrl}/auth/refresh`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({ refresh_token: storedRefresh })
        })

        if (res.ok) {
          const json = await res.json().catch(() => ({}))
          const data = json.data || json

          if (data?.access_token) {
            persistAuthSession(
              { access_token: data.access_token, refresh_token: data.refresh_token || storedRefresh },
              remember
            )

            return data.access_token as string
          }
        }
      }

      return null
    } catch {
      return null
    } finally {
      refreshPromise = null
    }
  })()

  return refreshPromise
}

export async function apiRequest<T = any>(endpoint: string, options: ApiRequestOptions = {}): Promise<T> {
  const { token, _retry = false, skipCache = false, preserveEnvelope = false, headers = {}, ...customConfig } = options
  const method = (customConfig.method || 'GET').toUpperCase()

  // Invalidasi cache GET setiap kali ada mutasi data
  if (['POST', 'PATCH', 'PUT', 'DELETE'].includes(method)) {
    getCache.clear()
  }

  const resolvedToken =
    token || getStoredAuth('access_token') || undefined

  const baseUrl = getApiBaseUrl().replace(/\/$/, '')
  const cleanEndpoint = endpoint.startsWith('/') ? endpoint : `/${endpoint}`
  const url = `${baseUrl}${cleanEndpoint}`
  const cacheKey = `${method}:${url}:${resolvedToken || 'anon'}:${preserveEnvelope}`

  // Deduplikasi & Short-lived Cache untuk GET request paralel
  if (method === 'GET' && !skipCache && typeof window !== 'undefined') {
    const cached = getCache.get(cacheKey)
    if (cached && Date.now() - cached.timestamp < CACHE_TTL_MS) {
      return cached.data as T
    }
    const existingInflight = inflightRequests.get(cacheKey)
    if (existingInflight) {
      return existingInflight as Promise<T>
    }
  }

  const defaultHeaders: Record<string, string> = {
    ...(customConfig.body != null ? { 'Content-Type': 'application/json' } : {}),
    Accept: 'application/json',
    ...(headers as Record<string, string>)
  }

  if (resolvedToken) {
    defaultHeaders['Authorization'] = `Bearer ${resolvedToken}`
  }

  // Auto Idempotency Key untuk operasi mutasi
  if (['POST', 'PATCH', 'PUT', 'DELETE'].includes(method)) {
    if (!defaultHeaders['X-Idempotency-Key']) {
      defaultHeaders['X-Idempotency-Key'] = `web-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`
    }
  }

  const requestPromise = (async (): Promise<T> => {
    try {
      const response = await fetch(url, {
        headers: defaultHeaders,
        ...customConfig
      })

      // Bila token expired (401), rotasi via refresh_token 1x
      if (response.status === 401 && !_retry && typeof window !== 'undefined' && !endpoint.includes('/auth/login')) {
        const newToken = await rotateAccessToken()
        if (newToken) {
          return apiRequest<T>(endpoint, { ...options, headers: defaultHeaders, token: newToken, _retry: true, skipCache: true })
        }
      }

      const json = await response.json().catch(() => ({}))

      if (!response.ok) {
        const errorMsg = toIndonesianMessage(json?.error?.message || json?.message, {
          code: json?.error?.code,
          status: response.status,
          fallback: 'Permintaan tidak dapat diproses. Silakan coba lagi.'
        })
        throw new ApiError(errorMsg, response.status, json?.error?.code, json?.error?.details,
          json?.meta?.request_id || response.headers.get('x-request-id') || undefined)
      }

      const unpacked = (preserveEnvelope ? json : json.data !== undefined ? json.data : json) as T
      if (method === 'GET' && typeof window !== 'undefined') {
        getCache.set(cacheKey, { timestamp: Date.now(), data: unpacked })
      }
      return unpacked
    } finally {
      inflightRequests.delete(cacheKey)
    }
  })()

  if (method === 'GET' && !skipCache && typeof window !== 'undefined') {
    inflightRequests.set(cacheKey, requestPromise)
  }

  return requestPromise
}

export function apiListRequest<T>(endpoint: string, options: ApiRequestOptions = {}) {
  return apiRequest<ApiResponse<T[]>>(endpoint, { ...options, preserveEnvelope: true })
}

export const KanopiApi = {
  // 1. IAM & Authentication
  registerAccount: (payload: { name: string; email: string; password: string; phone?: string }) =>
    apiRequest<{
      id: string
      email: string
      name: string
      verification_token?: string
      verification_mode?: 'dummy' | 'disabled'
      verification_expires_in?: number
    }>('/auth/register', { method: 'POST', body: JSON.stringify(payload) }),

  login: (credentials: { email: string; password: string }) =>
    apiRequest<{ access_token: string; refresh_token: string; user: KanopiUser }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify(credentials)
    }),

  verifyEmail: (payload: { token: string; code: string }) =>
    apiRequest<{ access_token: string; refresh_token: string; user: KanopiUser }>('/auth/verify-email', {
      method: 'POST',
      body: JSON.stringify(payload)
    }),

  resendVerification: (payload: { email: string; password: string }) =>
    apiRequest<{
      email: string
      verification_token: string
      verification_mode?: 'dummy' | 'disabled'
      verification_expires_in?: number
    }>('/auth/verification/resend', { method: 'POST', body: JSON.stringify(payload) }),

  registerAdopter: (payload: { name: string; email: string; password: string; phone?: string }) =>
    apiRequest<{ id: string; email: string; name: string; verification_token?: string }>('/adopters/register', {
      method: 'POST',
      body: JSON.stringify(payload)
    }),

  getCurrentUser: (token?: string) =>
    apiRequest<KanopiUser>('/me', { token }),

  updateMyProfile: (payload: { name?: string; phone?: string | null }) =>
    apiRequest<KanopiUser>('/me', { method: 'PATCH', body: JSON.stringify(payload) }),

  logout: (refreshToken?: string, token?: string) =>
    apiRequest('/auth/logout', {
      method: 'POST',
      body: JSON.stringify(refreshToken ? { refresh_token: refreshToken } : {}),
      token
    }),

  getUsers: (token?: string) =>
    apiRequest<KanopiUser[]>('/users', { token }),

  createUser: (payload: { email: string; name: string; password: string; phone?: string }, token?: string) =>
    apiRequest<KanopiUser>('/users', { method: 'POST', body: JSON.stringify(payload), token }),

  updateUser: (userId: string, payload: { name?: string; phone?: string }, token?: string) =>
    apiRequest<KanopiUser>(`/users/${userId}`, { method: 'PATCH', body: JSON.stringify(payload), token }),

  verifyUser: (userId: string, status: 'VERIFIED' | 'REJECTED', token?: string) =>
    apiRequest<KanopiUser>(`/users/${userId}/verify`, { method: 'PATCH', body: JSON.stringify({ verification_status: status }), token }),

  getRoles: (token?: string) =>
    apiRequest<any[]>('/roles', { token }),

  // 2. Organizations & Mitra
  getOrganizations: (token?: string) =>
    apiRequest<KanopiOrganization[]>('/organizations', { token }),

  createOrganization: (
    payload: {
      name: string
      type: 'COMMUNITY' | 'NGO' | 'GOVERNMENT' | 'CORPORATE'
      contact?: { email?: string; phone?: string; website?: string; address?: string }
    },
    token?: string
  ) =>
    apiRequest<KanopiOrganization>('/organizations', { method: 'POST', body: JSON.stringify(payload), token }),

  updateOrganization: (
    orgId: string,
    payload: {
      name?: string
      type?: 'COMMUNITY' | 'NGO' | 'GOVERNMENT' | 'CORPORATE'
      contact?: { email?: string; phone?: string; website?: string; address?: string }
    },
    token?: string
  ) =>
    apiRequest<KanopiOrganization>(`/organizations/${encodeURIComponent(orgId)}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
      token
    }),

  verifyOrganization: (orgId: string, verificationStatus: 'PENDING' | 'VERIFIED' | 'REJECTED', token?: string) =>
    apiRequest<KanopiOrganization>(`/organizations/${orgId}/verify`, {
      method: 'PATCH',
      body: JSON.stringify({ verification_status: verificationStatus }),
      token
    }),

  // 3. Kawasan Konservasi & Batas WebGIS (Area Module)
  getAdminAreas: (token?: string) =>
    apiRequest<KanopiArea[]>('/admin/areas', { token }),

  getPublicAreas: (token?: string) =>
    apiRequest<KanopiArea[]>('/areas', { token }),

  getAreaDetail: (id: string, token?: string) =>
    apiRequest<KanopiArea>(`/areas/${id}`, { token }),

  createArea: (
    payload: { name: string; org_id: string; description?: string; boundaries_geojson?: any; legal_doc_urls?: string[] },
    token?: string
  ) =>
    apiRequest<KanopiArea>('/admin/areas', { method: 'POST', body: JSON.stringify(payload), token }),

  publishArea: (areaId: string, token?: string) =>
    apiRequest<KanopiArea>(`/admin/areas/${areaId}/publish`, { method: 'POST', token }),

  // 4. Inventaris & Review Pohon (Registry & Review Module)
  getAdminTrees: (
    params?: { area_id?: string; lifecycle_status?: string; adoption_status?: string; page?: number; limit?: number },
    token?: string
  ) => {
    const query = new URLSearchParams()
    if (params?.area_id) query.append('area_id', params.area_id)
    if (params?.lifecycle_status) query.append('lifecycle_status', params.lifecycle_status)
    if (params?.adoption_status) query.append('adoption_status', params.adoption_status)
    if (params?.page) query.append('page', String(params.page))
    if (params?.limit) query.append('limit', String(params.limit))
    const qs = query.toString()
    return apiRequest<KanopiTree[]>(`/admin/trees${qs ? `?${qs}` : ''}`, { token, skipCache: true })
  },

  getPublicTrees: (params?: { area_id?: string; page?: number; limit?: number }, token?: string) => {
    const query = new URLSearchParams()
    if (params?.area_id) query.append('area_id', params.area_id)
    if (params?.page) query.append('page', String(params.page))
    if (params?.limit) query.append('limit', String(params.limit))
    const qs = query.toString()
    return apiRequest<KanopiTree[]>(`/trees${qs ? `?${qs}` : ''}`, { token })
  },

  getReviewQueue: (token?: string) =>
    apiRequest<KanopiSubmission[]>('/admin/review-queue', { token }),

  reviewSubmission: (
    submissionId: string,
    payload: { decision: 'APPROVED' | 'REVISION_REQUIRED' | 'REJECTED'; notes?: string; affected_sections?: string[] },
    token?: string
  ) =>
    apiRequest(`/admin/submissions/${submissionId}/review`, { method: 'POST', body: JSON.stringify(payload), token }),

  publishTree: (treeId: string, token?: string) =>
    apiRequest<KanopiTree>(`/admin/trees/${treeId}/publish`, { method: 'POST', token }),

  updateTreeAvailability: (
    treeId: string,
    status: 'ELIGIBLE' | 'UNAVAILABLE' | 'SUSPENDED',
    token?: string
  ) =>
    apiRequest<KanopiTree>(`/admin/trees/${treeId}/availability`, {
      method: 'PATCH',
      body: JSON.stringify({ adoption_status: status }),
      token
    }),

  // 5. Adopsi & Transaksi (Commerce Module)
  getAdoptionPackages: (token?: string) =>
    apiRequest<KanopiAdoptionPackage[]>('/adoption-packages', { token }),

  getMyAdoptions: (token?: string) =>
    apiRequest<any[]>('/me/adoptions', { token }),

  createAdoptionOrder: (payload: { tree_id: string; package_id: string; org_id?: string }, token?: string) =>
    apiRequest('/adoption-orders', { method: 'POST', body: JSON.stringify(payload), token }),

  getOrders: () => apiRequest<any[]>('/orders', { skipCache: true }),
  getCertificates: () => apiRequest<any[]>('/certificates', { skipCache: true }),
  getAuditLog: () => apiRequest<any[]>('/admin/audit-log', { skipCache: true }),
  getEvidence: () => apiRequest<any[]>('/evidence', { skipCache: true }),
  getEvidenceUrl: (id: string) => apiRequest<{ url: string }>(`/evidence/${encodeURIComponent(id)}/url`),
  reconcilePayment: (orderNo: string) => apiRequest(`/admin/orders/${encodeURIComponent(orderNo)}/reconcile`, { method: 'POST' }),
  reviewTree: (id: string, decision: 'APPROVED' | 'REVISION_REQUIRED', notes: string) =>
    apiRequest(`/admin/trees/${encodeURIComponent(id)}/review`, { method: 'POST', body: JSON.stringify({ decision, notes }) }),
  triageIncident: (id: string, status: 'INSPECTION_ASSIGNED' | 'RESOLVED', assigneeId?: string) =>
    apiRequest(`/admin/incidents/${encodeURIComponent(id)}/triage`, { method: 'PATCH', body: JSON.stringify({ status, assignee_id: assigneeId }) }),

  verifyCertificateToken: (tokenString: string) =>
    apiRequest(`/certificates/verify/${encodeURIComponent(tokenString)}`),

  // 6. Penugasan Lapangan & Jadwal (Assignment Module)
  getAdminAssignments: (status?: string, token?: string) => {
    const qs = status ? `?status=${encodeURIComponent(status)}` : ''
    return apiRequest<KanopiAssignment[]>(`/admin/assignments${qs}`, { token })
  },

  getAssignedAssignments: (token?: string) => apiRequest<KanopiAssignment[]>('/assignments', { token }),

  createAssignment: (
    payload: {
      type: string
      area_id: string
      assignee_id: string
      priority?: 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT'
      due_at?: string
      target_tree_ids?: string[]
    },
    token?: string
  ) =>
    apiRequest<KanopiAssignment>('/admin/assignments', { method: 'POST', body: JSON.stringify(payload), token }),

  cancelAssignment: (assignmentId: string, reason = 'Dibatalkan oleh Admin', token?: string) =>
    apiRequest<KanopiAssignment>(`/admin/assignments/${assignmentId}/cancel`, {
      method: 'POST',
      body: JSON.stringify({ reason }),
      token
    }),

  // 7. Insiden & Triage Pohon (Incident Module)
  getAdminIncidents: (token?: string) =>
    apiRequest<KanopiIncident[]>('/admin/incidents', { token, skipCache: true }),

  reportIncident: (
    payload: { tree_id: string; severity: 'low' | 'medium' | 'high' | 'critical'; description: string },
    token?: string
  ) =>
    apiRequest<KanopiIncident>('/incidents', { method: 'POST', body: JSON.stringify(payload), token }),

  // 8. Master Data (Species & Form Template)
  getMasterSpecies: (token?: string) =>
    apiRequest<KanopiSpecies[]>('/species', { token }),

  createSpecies: (
    payload: { local_name: string; scientific_name: string; family?: string; native?: boolean; iucn_status?: string },
    token?: string
  ) =>
    apiRequest<KanopiSpecies>('/admin/species', { method: 'POST', body: JSON.stringify(payload), token }),

  getAdminFormTemplates: (token?: string) =>
    apiRequest<any[]>('/admin/form-templates', { token }),

  createFormTemplate: (
    payload: {
      task_type: string
      version: number
      schema: Record<string, any>
      evidence_rules?: Record<string, any>
    },
    token?: string
  ) =>
    apiRequest('/admin/form-templates', { method: 'POST', body: JSON.stringify(payload), token }),

  // 9. Aggregated Dashboard Overview
  getDashboardAggregates: (token?: string) => apiRequest<DashboardAggregates & { health: { status: string; count: number }[] }>('/dashboard/summary', { token, skipCache: true }),

  // 10. Extended CRUD & Operasional
  updateArea: (id: string, payload: { name?: string; description?: string; legal_status?: string; boundaries_geojson?: any; legal_doc_urls?: string[] }, token?: string) =>
    apiRequest<KanopiArea>(`/admin/areas/${encodeURIComponent(id)}`, { method: 'PATCH', body: JSON.stringify(payload), token }),

  getAreaZones: (areaId: string, token?: string) =>
    apiRequest<any[]>(`/admin/areas/${encodeURIComponent(areaId)}/zones`, { token }),

  createAreaZone: (areaId: string, payload: { name: string; geojson_polygon: any }, token?: string) =>
    apiRequest(`/admin/areas/${encodeURIComponent(areaId)}/zones`, { method: 'POST', body: JSON.stringify(payload), token }),

  updateAreaZone: (areaId: string, zoneId: string, payload: { name?: string; geojson_polygon?: any }, token?: string) =>
    apiRequest(`/admin/areas/${encodeURIComponent(areaId)}/zones/${encodeURIComponent(zoneId)}`, { method: 'PATCH', body: JSON.stringify(payload), token }),

  registerTree: (payload: { client_uuid: string; assignment_id?: string; area_id: string; species_id: string; barcode_uid?: string; lat: number; lon: number; accuracy_m: number; initial_health: 'HEALTHY' | 'ATTENTION' | 'UNHEALTHY' | 'CRITICAL' }, token?: string) =>
    apiRequest<KanopiTree>('/tree-registrations', { method: 'POST', body: JSON.stringify(payload), token,
      headers: { 'X-Idempotency-Key': `tree-${payload.client_uuid}` } }),

  resolveTree: (query: { code?: string; barcode?: string }) => {
    const params = new URLSearchParams()
    if (query.code) params.append('code', query.code)
    if (query.barcode) params.append('barcode', query.barcode)
    return apiRequest<KanopiTree>(`/trees/resolve?${params.toString()}`)
  },

  getOrgMembers: (orgId: string, token?: string) =>
    apiRequest<any[]>(`/organizations/${encodeURIComponent(orgId)}/members`, { token }),

  setOrgMembership: (orgId: string, userId: string, payload: { role_id: string; status?: string }, token?: string) =>
    apiRequest(`/organizations/${encodeURIComponent(orgId)}/members/${encodeURIComponent(userId)}`, { method: 'PUT', body: JSON.stringify(payload), token }),

  startAssignment: (assignmentId: string, token?: string) =>
    apiRequest(`/assignments/${encodeURIComponent(assignmentId)}/start`, { method: 'POST', token }),

  getNotifications: (token?: string) =>
    apiRequest<any[]>('/notifications', { token, skipCache: true }),

  markNotificationRead: (notificationId: string, token?: string) =>
    apiRequest(`/notifications/${encodeURIComponent(notificationId)}/read`, { method: 'PATCH', token }),

  initEvidenceUpload: (payload: { submission_id: string; mime: string; bytes: number; checksum_sha256: string; lat: number; lon: number; accuracy_m: number; captured_at: string; target_id?: string }, token?: string) =>
    apiRequest<{ upload_url: string; evidence_id: string }>('/evidence/uploads/init', { method: 'POST', body: JSON.stringify(payload), token }),

  completeEvidenceUpload: (payload: { evidence_id: string; checksum_sha256: string }, token?: string) =>
    apiRequest('/evidence/uploads/complete', { method: 'POST', body: JSON.stringify(payload), token })
}
