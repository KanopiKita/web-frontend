import { ApiError } from '@/libs/api'

export function paymentError(error: unknown) {
  if (error instanceof ApiError) return `${error.message} (${error.code})`

  return error instanceof Error ? error.message : 'Permintaan pembayaran gagal.'
}
