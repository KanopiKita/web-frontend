import { getIndonesianErrorMessage } from '@/libs/errors/id'

export function areaError(error: unknown): string {
  return getIndonesianErrorMessage(error, 'Terjadi kesalahan. Silakan coba lagi.')
}
