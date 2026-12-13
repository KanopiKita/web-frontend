import { ApiError } from '@/libs/api'

export function getDashboardErrorMessage(error: unknown, fallback: string): string {
  if (error instanceof ApiError && error.message) return error.message
  if (error instanceof Error && error.message) return error.message

  return fallback
}
