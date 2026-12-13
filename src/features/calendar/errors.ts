import { isApiError } from '@/libs/api/errors'

/**
 * Keep backend error codes visible in user-facing messages.
 */
export function calendarError(error: unknown, fallback: string): string {
  if (isApiError(error)) {
    return error.message ? `${error.message}${error.code ? ` (${error.code})` : ''}` : fallback
  }

  if (error instanceof Error) return error.message || fallback

  return fallback
}
