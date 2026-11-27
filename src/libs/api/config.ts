const LOCAL_HOSTNAMES = new Set(['localhost', '127.0.0.1', '::1'])

export const API_TIMEOUT_MS = Number(process.env.NEXT_PUBLIC_API_TIMEOUT_MS || 15_000)

function normalizeBaseUrl(url: string): string {
  return url.replace(/\/+$/, '')
}

/**
 * Base URL for client components.
 * Non-localhost uses a relative path so it works behind the reverse proxy.
 */
export function getApiBaseUrl(): string {
  if (typeof window !== 'undefined') {
    if (LOCAL_HOSTNAMES.has(window.location.hostname)) {
      return normalizeBaseUrl(process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000/v1')
    }

    return normalizeBaseUrl(process.env.NEXT_PUBLIC_API_BASE_PATH || '/v1')
  }

  return getServerApiBaseUrl()
}

/**
 * Base URL for Server Components, Server Actions, or Route Handlers.
 * Use INTERNAL_API_URL so requests do not go through the public network.
 */
export function getServerApiBaseUrl(): string {
  return normalizeBaseUrl(
    process.env.INTERNAL_API_URL || process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:3000/v1'
  )
}
