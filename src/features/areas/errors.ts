import { ApiError } from '@/libs/api'

export function areaError(error: unknown): string {
  if (error instanceof ApiError) return `${error.message}${error.code ? ` (${error.code})` : ''}`
  return error instanceof Error ? error.message : 'Terjadi kesalahan. Silakan coba lagi.'
}
