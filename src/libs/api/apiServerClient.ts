import 'server-only'

import { create, type AxiosRequestConfig } from 'axios'

import { API_TIMEOUT_MS, getServerApiBaseUrl } from './config'
import { isApiErrorResponse, unwrapData } from './envelope'
import { toIndonesianMessage } from '@/libs/errors/id'

import { ApiError, normalizeApiError } from './errors'
import type { ApiEnvelope, ApiPaginated } from './types'

type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'

export interface ServerApiRequestOptions {
  params?: Record<string, unknown>
  headers?: Record<string, string>
  token?: string
  cookie?: string
  signal?: AbortSignal
  timeout?: number
}

const serverHttp = create({
  baseURL: getServerApiBaseUrl(),
  timeout: API_TIMEOUT_MS,
  headers: { Accept: 'application/json' },
  paramsSerializer: { indexes: null }
})

function toConfig(method: HttpMethod, path: string, options: ServerApiRequestOptions = {}): AxiosRequestConfig {
  return {
    method,
    url: path,
    params: options.params,
    headers: {
      ...(options.token ? { Authorization: `Bearer ${options.token}` } : {}),
      ...(options.cookie ? { Cookie: options.cookie } : {}),
      ...options.headers
    },
    signal: options.signal,
    timeout: options.timeout ?? API_TIMEOUT_MS
  }
}

function throwIfApiError(payload: unknown): void {
  if (isApiErrorResponse(payload)) {
    throw new ApiError(toIndonesianMessage(payload.error.message, { code: payload.error.code }), {
      code: payload.error.code,
      details: payload.error.details,
      requestId: payload.meta?.request_id
    })
  }
}

async function requestData<T>(config: AxiosRequestConfig): Promise<T> {
  try {
    const response = await serverHttp.request<ApiEnvelope<T> | T>(config)

    throwIfApiError(response.data)

    return unwrapData<T>(response.data)
  } catch (error) {
    throw normalizeApiError(error)
  }
}

export const serverApiClient = {
  get<T>(path: string, options?: ServerApiRequestOptions): Promise<T> {
    return requestData<T>(toConfig('GET', path, options))
  },

  async getPaginated<T>(path: string, options?: ServerApiRequestOptions): Promise<ApiPaginated<T>> {
    try {
      const response = await serverHttp.request<ApiPaginated<T>>(toConfig('GET', path, options))

      throwIfApiError(response.data)

      return response.data
    } catch (error) {
      throw normalizeApiError(error)
    }
  },

  post<T, TBody = unknown>(path: string, body?: TBody, options?: ServerApiRequestOptions): Promise<T> {
    return requestData<T>({ ...toConfig('POST', path, options), data: body })
  },

  put<T, TBody = unknown>(path: string, body?: TBody, options?: ServerApiRequestOptions): Promise<T> {
    return requestData<T>({ ...toConfig('PUT', path, options), data: body })
  },

  patch<T, TBody = unknown>(path: string, body?: TBody, options?: ServerApiRequestOptions): Promise<T> {
    return requestData<T>({ ...toConfig('PATCH', path, options), data: body })
  },

  delete<T>(path: string, options?: ServerApiRequestOptions): Promise<T> {
    return requestData<T>(toConfig('DELETE', path, options))
  }
}
