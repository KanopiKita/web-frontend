import { isApiError } from '@/libs/api/errors'

export function getIncidentsErrorMessage(error: unknown, fallback: string): string {
  if (isApiError(error)) return error.message || fallback
  if (error instanceof Error) return error.message || fallback

  return fallback
}
