/**
 * Tujuan setelah login ditentukan oleh role efektif dari server.
 * Akun umum diarahkan ke onboarding; Surveyor hanya mengelola profil di web.
 */
export function getPostLoginPath(role?: string | null): string {
  if (!role || role === 'USER') return '/dashboard'

  if (role === 'SURVEYOR') return '/dashboard/settings/account'

  return '/dashboard'
}

/**
 * Hanya izinkan redirect internal. Menolak URL absolut, protocol-relative,
 * backslash, dan kembali ke halaman autentikasi.
 */
export function getSafeRedirectPath(value: string | null | undefined, fallback: string): string {
  if (!value) return fallback

  if (!value.startsWith('/') || value.startsWith('//') || value.includes('\\')) return fallback

  if (/[\u0000-\u001f]/.test(value)) return fallback

  const path = value.split(/[?#]/)[0]

  if (path === '/login' || path === '/register' || path === '/forgot-password' || path === '/verify-email' || path === '/session-unavailable') {
    return fallback
  }

  return value
}
