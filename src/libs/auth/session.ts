export const AUTH_STORAGE_KEYS = ['access_token', 'refresh_token', 'user'] as const

export type AuthStorageKey = (typeof AUTH_STORAGE_KEYS)[number]

export function getStoredAuth(key: AuthStorageKey): string | null {
  if (typeof window === 'undefined') return null

  return window.localStorage.getItem(key) ?? window.sessionStorage.getItem(key)
}

export function isPersistentSession(): boolean {
  if (typeof window === 'undefined') return false

  return Boolean(window.localStorage.getItem('refresh_token'))
}

export function setAuthCookie(accessToken: string, remember = isPersistentSession()) {
  if (typeof document === 'undefined') return

  const isSecure = typeof window !== 'undefined' && window.location.protocol === 'https:'
  const maxAge = remember ? '; max-age=3600' : ''

  document.cookie = `access_token=${accessToken}; path=/; SameSite=Lax${maxAge}${isSecure ? '; Secure' : ''}`
}

/**
 * Persist the session according to the "Remember me" option.
 * remember=true  -> localStorage + 1-hour cookie
 * remember=false -> sessionStorage + session cookie
 */
export function persistAuthSession(
  session: { access_token: string; refresh_token?: string; user?: unknown },
  remember: boolean
) {
  if (typeof window === 'undefined') return

  const target = remember ? window.localStorage : window.sessionStorage
  const stale = remember ? window.sessionStorage : window.localStorage

  AUTH_STORAGE_KEYS.forEach(key => stale.removeItem(key))
  target.setItem('access_token', session.access_token)

  if (session.refresh_token) target.setItem('refresh_token', session.refresh_token)

  if (session.user !== undefined) target.setItem('user', JSON.stringify(session.user))

  setAuthCookie(session.access_token, remember)
}

export function clearStoredAuth() {
  if (typeof window === 'undefined') return

  AUTH_STORAGE_KEYS.forEach(key => {
    window.localStorage.removeItem(key)
    window.sessionStorage.removeItem(key)
  })
  document.cookie = 'access_token=; path=/; max-age=0; SameSite=Lax'
}
