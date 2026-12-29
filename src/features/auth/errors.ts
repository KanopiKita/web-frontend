import { isApiError } from '@/libs/api/errors'

const DEFAULT_LOGIN_ERROR = 'Gagal masuk. Periksa email dan kata sandi Anda.'

const AUTH_ERROR_MESSAGES: Record<string, string> = {
  AUTH_INVALID_CREDENTIALS: 'Email atau kata sandi salah.',
  AUTH_RATE_LIMITED: 'Terlalu banyak percobaan masuk. Coba lagi beberapa saat.',
  AUTH_ACCOUNT_INACTIVE: 'Akun Anda tidak aktif. Hubungi administrator.',
  AUTH_EMAIL_NOT_VERIFIED: 'Email belum diverifikasi. Selesaikan verifikasi terlebih dahulu.',
  NETWORK_ERROR: 'Tidak dapat terhubung ke server. Periksa koneksi Anda.'
}

export function isEmailNotVerifiedError(error: unknown): boolean {
  return isApiError(error) && error.code === 'AUTH_EMAIL_NOT_VERIFIED'
}

export function getLoginErrorMessage(error: unknown): string {
  if (!isApiError(error)) return DEFAULT_LOGIN_ERROR

  // Login hanya boleh menampilkan pesan seputar autentikasi. Pesan otorisasi
  // (mis. FORBIDDEN_CAPABILITY) atau error server mentah tidak boleh bocor ke sini.
  return AUTH_ERROR_MESSAGES[error.code] || DEFAULT_LOGIN_ERROR
}
