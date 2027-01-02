import { create, isAxiosError, type AxiosError, type AxiosRequestConfig, type InternalAxiosRequestConfig } from 'axios'

import { clearStoredAuth, getStoredAuth, isPersistentSession, persistAuthSession } from '@/libs/auth/session'
import { toIndonesianMessage } from '@/libs/errors/id'

import { API_TIMEOUT_MS, getApiBaseUrl } from './config'
import { isApiErrorResponse, unwrapData } from './envelope'
import { ApiError, normalizeApiError } from './errors'
import type { ApiEnvelope, ApiPaginated } from './types'

type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'
type RetryableRequestConfig = InternalAxiosRequestConfig & { _retry?: boolean }

export interface ApiRequestOptions {
  params?: Record<string, unknown>
  headers?: Record<string, string>
  signal?: AbortSignal
  timeout?: number
}

const AUTH_PATHS = [
  '/auth/login',
  '/auth/refresh',
  '/auth/register',
  '/auth/verify-email',
  '/auth/verification/resend',
  '/adopters/register'
]

function isAuthPath(url?: string): boolean {
  return Boolean(url && AUTH_PATHS.some(path => url.includes(path)))
}

function createIdempotencyKey(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `web-${crypto.randomUUID()}`
  }

  return `web-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`
}

export const apiHttp = create({
  baseURL: getApiBaseUrl(),
  timeout: API_TIMEOUT_MS,
  headers: { Accept: 'application/json' },
  paramsSerializer: { indexes: null }
})

const refreshHttp = create({
  baseURL: getApiBaseUrl(),
  timeout: API_TIMEOUT_MS,
  headers: { Accept: 'application/json' }
})

apiHttp.interceptors.request.use(config => {
  const token = getStoredAuth('access_token')

  // Jangan pernah mengirim token lama ke endpoint autentikasi publik seperti
  // /auth/login; sesi stale tidak boleh memengaruhi proses login.
  if (token && !isAuthPath(config.url) && !config.headers.get('Authorization')) {
    config.headers.set('Authorization', `Bearer ${token}`)
  }

  const method = (config.method || 'get').toUpperCase()

  if (['POST', 'PUT', 'PATCH', 'DELETE'].includes(method) && !config.headers.get('X-Idempotency-Key')) {
    config.headers.set('X-Idempotency-Key', createIdempotencyKey())
  }

  return config
})

let refreshPromise: Promise<string | null> | null = null

async function refreshAccessToken(): Promise<string | null> {
  if (refreshPromise) return refreshPromise

  const refreshToken = getStoredAuth('refresh_token')

  if (!refreshToken) return null

  const remember = isPersistentSession()

  refreshPromise = (async () => {
    try {
      const response = await refreshHttp.post(
        '/auth/refresh',
        { refresh_token: refreshToken },
        { timeout: API_TIMEOUT_MS, headers: { Accept: 'application/json' } }
      )

      const data = unwrapData<{ access_token?: string; refresh_token?: string }>(
        response.data as ApiEnvelope<{ access_token?: string; refresh_token?: string }>
      )

      if (!data?.access_token) return null

      persistAuthSession(
        {
          access_token: data.access_token,
          refresh_token: data.refresh_token || refreshToken
        },
        remember
      )

      return data.access_token
    } catch (error) {
      if (isAxiosError(error) && [401, 403].includes(error.response?.status ?? 0)) {
        clearStoredAuth()
      }

      return null
    } finally {
      refreshPromise = null
    }
  })()

  return refreshPromise
}

apiHttp.interceptors.response.use(
  response => response,
  async (error: AxiosError) => {
    const config = error.config as RetryableRequestConfig | undefined
    const status = error.response?.status

    if (status === 401 && config && !config._retry && !isAuthPath(config.url)) {
      config._retry = true

      const token = await refreshAccessToken()

      if (token) {
        config.headers.set('Authorization', `Bearer ${token}`)

        return apiHttp.request(config)
      }
    }

    return Promise.reject(normalizeApiError(error))
  }
)

function toConfig(method: HttpMethod, path: string, options: ApiRequestOptions = {}): AxiosRequestConfig {
  return {
    method,
    url: path,
    params: options.params,
    headers: options.headers,
    signal: options.signal,
    timeout: options.timeout ?? API_TIMEOUT_MS
  }
}

function throwIfApiError(payload: unknown): void {
  if (isApiErrorResponse(payload)) {
    throw new ApiError(toIndonesianMessage(payload.error.message, { code: payload.error.code }), {
      status: 200,
      code: payload.error.code,
      details: payload.error.details,
      requestId: payload.meta?.request_id
    })
  }
}

async function requestData<T>(config: AxiosRequestConfig): Promise<T> {
  const response = await apiHttp.request<ApiEnvelope<T> | T>(config)

  throwIfApiError(response.data)

  return unwrapData<T>(response.data)
}

export const apiClient = {
  get<T>(path: string, options?: ApiRequestOptions): Promise<T> {
    return requestData<T>(toConfig('GET', path, options))
  },

  async getPaginated<T>(path: string, options?: ApiRequestOptions): Promise<ApiPaginated<T>> {
    const response = await apiHttp.request<ApiPaginated<T>>(toConfig('GET', path, options))

    throwIfApiError(response.data)

    return response.data
  },

  post<T, TBody = unknown>(path: string, body?: TBody, options?: ApiRequestOptions): Promise<T> {
    return requestData<T>({ ...toConfig('POST', path, options), data: body })
  },

  put<T, TBody = unknown>(path: string, body?: TBody, options?: ApiRequestOptions): Promise<T> {
    return requestData<T>({ ...toConfig('PUT', path, options), data: body })
  },

  patch<T, TBody = unknown>(path: string, body?: TBody, options?: ApiRequestOptions): Promise<T> {
    return requestData<T>({ ...toConfig('PATCH', path, options), data: body })
  },

  delete<T>(path: string, options?: ApiRequestOptions): Promise<T> {
    return requestData<T>(toConfig('DELETE', path, options))
  }
}
