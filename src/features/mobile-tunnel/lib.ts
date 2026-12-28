import type { MobileTunnelInfo } from './types'

/** The tunnel workflow refreshes the timestamp every 3 hours; treat older links as stale. */
export const MOBILE_TUNNEL_MAX_AGE_MS = 24 * 60 * 60 * 1000

const EXPO_PROTOCOLS = new Set(['exp:', 'exps:'])

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

function asStringOrNull(value: unknown): string | null {
  return typeof value === 'string' && value.trim().length > 0 ? value.trim() : null
}

export function isSafeExpoTunnelUrl(value: string): boolean {
  try {
    const parsed = new URL(value)

    
return EXPO_PROTOCOLS.has(parsed.protocol) && parsed.hostname.length > 0
  } catch {
    return false
  }
}

export function parseMobileTunnelPayload(payload: unknown): MobileTunnelInfo | null {
  if (!isRecord(payload)) return null

  const status = payload.status === 'online' || payload.status === 'offline' ? payload.status : null

  if (!status) return null

  const rawUrl = asStringOrNull(payload.url)

  return {
    status,
    url: rawUrl && isSafeExpoTunnelUrl(rawUrl) ? rawUrl : null,
    branch: asStringOrNull(payload.branch),
    commit: asStringOrNull(payload.commit),
    workflowRunUrl: asStringOrNull(payload.workflowRunUrl),
    updatedAt: asStringOrNull(payload.updatedAt)
  }
}

export function isTunnelActive(info: MobileTunnelInfo | null | undefined, now = Date.now()): boolean {
  if (!info || info.status !== 'online' || !info.url) return false
  if (!isSafeExpoTunnelUrl(info.url)) return false
  if (!info.updatedAt) return true

  const updatedAtMs = Date.parse(info.updatedAt)

  if (!Number.isFinite(updatedAtMs)) return false

  const age = now - updatedAtMs

  
return age >= 0 && age <= MOBILE_TUNNEL_MAX_AGE_MS
}

export function formatTunnelTimestamp(value: string | null): string {
  if (!value) return '-'
  const timestamp = Date.parse(value)

  if (!Number.isFinite(timestamp)) return '-'

  return new Intl.DateTimeFormat('id-ID', {
    dateStyle: 'medium',
    timeStyle: 'short',
    timeZone: 'Asia/Jakarta'
  }).format(new Date(timestamp))
}
