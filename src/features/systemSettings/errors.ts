import { isApiError } from '@/libs/api'

export function systemSettingsError(error: unknown, fallback: string): string {
  if (isApiError(error)) return `${error.message || fallback}${error.code ? ` (${error.code})` : ''}`
  if (error instanceof Error && error.message) return error.message

  return fallback
}
