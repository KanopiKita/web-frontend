import type { ApiEnvelope, ApiErrorResponse, ApiSuccess } from './types'

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

export function isApiSuccess<T>(payload: unknown): payload is ApiSuccess<T> {
  return isRecord(payload) && 'data' in payload && !payload.error
}

export function isApiErrorResponse(payload: unknown): payload is ApiErrorResponse {
  return isRecord(payload) && 'error' in payload && Boolean(payload.error)
}

/**
 * Only unwrap when the payload is an actual API envelope.
 * Domain objects that happen to have a `data` property are not envelopes.
 */
export function unwrapData<T>(payload: ApiEnvelope<T> | T): T {
  if (!isRecord(payload) || !('data' in payload)) return payload as T

  if (isApiSuccess<T>(payload)) return payload.data

  return payload as T
}
