import { getIndonesianErrorMessage } from '@/libs/errors/id'

export function treeError(error: unknown) {
  return getIndonesianErrorMessage(error, 'Gagal memproses data pohon. Silakan coba lagi.')
}
