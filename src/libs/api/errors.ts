import { isAxiosError } from 'axios'

import { toIndonesianMessage } from '@/libs/errors/id'

import type { ApiErrorBody, ApiMeta } from './types'

export interface ApiErrorOptions {
  status?: number
  code?: string
  details?: unknown
  requestId?: string
  cause?: unknown
}

export class ApiError extends Error {
  readonly status: number
  readonly code: string
  readonly details?: unknown
  readonly requestId?: string

  constructor(message: string, options: ApiErrorOptions = {}) {
    super(message)

    this.name = 'ApiError'
    this.status = options.status ?? 0
    this.code = options.code ?? 'UNKNOWN_ERROR'
    this.details = options.details
    this.requestId = options.requestId

    if (options.cause !== undefined) this.cause = options.cause
  }
}

export function isApiError(error: unknown): error is ApiError {
  return error instanceof ApiError
}

export function normalizeApiError(error: unknown): ApiError {
  if (error instanceof ApiError) return error

  if (isAxiosError(error)) {
    const response = error.response
    const payload = response?.data as { error?: ApiErrorBody; meta?: ApiMeta } | undefined
    const body = payload?.error

    const status = response?.status ?? 0
    const code = body?.code || (response ? 'HTTP_ERROR' : 'NETWORK_ERROR')

    return new ApiError(
      toIndonesianMessage(body?.message || error.message, {
        code,
        status,
        fallback: 'Permintaan ke server gagal. Silakan coba lagi.'
      }),
      {
        status,
        code,
        details: body?.details,
        requestId: payload?.meta?.request_id || (response?.headers?.['x-request-id'] as string | undefined),
        cause: error
      }
    )
  }

  if (error instanceof Error) {
    return new ApiError(
      toIndonesianMessage(error.message, { code: 'CLIENT_ERROR', fallback: 'Terjadi kesalahan. Silakan coba lagi.' }),
      { code: 'CLIENT_ERROR', cause: error }
    )
  }

  return new ApiError('Terjadi kesalahan yang tidak dikenal.', { code: 'UNKNOWN_ERROR', cause: error })
}
