import { ApiError } from '@/libs/api'
export function treeError(error: unknown) {
  if (error instanceof ApiError) return `${error.message}${error.code ? ` (${error.code})` : ''}`
  return error instanceof Error ? error.message : 'Gagal memproses data pohon.'
}
