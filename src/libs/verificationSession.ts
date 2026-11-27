const KEYS = {
  token: 'kanopi_verification_token',
  email: 'kanopi_verification_email',
  mode: 'kanopi_verification_mode'
} as const

export type VerificationMode = 'dummy' | 'disabled'

export function saveVerificationSession(data: {
  token: string
  email: string
  mode?: VerificationMode | string
}) {
  if (typeof window === 'undefined') return

  sessionStorage.setItem(KEYS.token, data.token)
  sessionStorage.setItem(KEYS.email, data.email)
  sessionStorage.setItem(KEYS.mode, data.mode || 'disabled')
}

export function readVerificationSession() {
  if (typeof window === 'undefined') return null

  const token = sessionStorage.getItem(KEYS.token)
  const email = sessionStorage.getItem(KEYS.email)
  const mode = (sessionStorage.getItem(KEYS.mode) || 'disabled') as VerificationMode

  return { token, email, mode }
}

export function clearVerificationSession() {
  if (typeof window === 'undefined') return

  Object.values(KEYS).forEach(key => sessionStorage.removeItem(key))
}
