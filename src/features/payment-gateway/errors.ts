import { getIndonesianErrorMessage } from '@/libs/errors/id'

export function paymentError(error: unknown) {
  return getIndonesianErrorMessage(error, 'Permintaan pembayaran gagal. Silakan coba lagi.')
}
