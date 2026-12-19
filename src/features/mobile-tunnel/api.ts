import { parseMobileTunnelPayload } from './lib'
import type { MobileTunnelInfo } from './types'

const MOBILE_TUNNEL_FILE = '/mobile-tunnel.json'

export async function getMobileTunnel(signal?: AbortSignal): Promise<MobileTunnelInfo | null> {
  const response = await fetch(`${MOBILE_TUNNEL_FILE}?t=${Date.now()}`, {
    method: 'GET',
    headers: { Accept: 'application/json' },
    cache: 'no-store',
    signal
  })

  // The file only exists after the mobile Expo tunnel workflow has published once.
  if (response.status === 404) return null

  if (!response.ok) {
    throw new Error(`Gagal memuat tautan Expo tunnel (HTTP ${response.status}).`)
  }

  const payload: unknown = await response.json()

  
return parseMobileTunnelPayload(payload)
}
