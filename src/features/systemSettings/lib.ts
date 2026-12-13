import type {
  HealthStatus,
  MapCredentialsFormValues,
  MapStyleValue,
  MapboxStyleOption,
  ManualPaymentFormValues,
  ReconcilePaymentResult
} from './types'

export const MAPBOX_TOKEN_STORAGE_KEY = 'kanopi_mapbox_token'
export const MAPBOX_STYLE_STORAGE_KEY = 'kanopi_mapbox_style'

export const MAPBOX_STYLE_VALUES = [
  'satellite-streets-v12',
  'outdoors-v12',
  'light-v11',
  'dark-v11'
] as const satisfies readonly MapStyleValue[]

export const DEFAULT_MAP_STYLE: MapStyleValue = 'satellite-streets-v12'

export const mapboxStyleOptions = [
  { value: 'satellite-streets-v12', label: 'Satellite Streets v12 (Citra Satelit + Batas Wilayah)' },
  { value: 'outdoors-v12', label: 'Outdoors v12 (Topografi Kehutanan & Kontur)' },
  { value: 'light-v11', label: 'Light v11 (Minimalis Bersih untuk Data Spasial)' },
  { value: 'dark-v11', label: 'Dark v11 (Kontras Tinggi Monitoring Malam)' }
] as const satisfies readonly MapboxStyleOption[]

export const mapCredentialsDefaults: MapCredentialsFormValues = {
  mapboxToken: '',
  defaultMapStyle: DEFAULT_MAP_STYLE
}

export const manualPaymentDefaults: ManualPaymentFormValues = { orderNo: '' }

export function isValidMapboxToken(token: string): boolean {
  const trimmed = token.trim()

  return trimmed.startsWith('pk.') && trimmed.length > 20
}

function isMapStyleValue(value: string | null): value is MapStyleValue {
  return MAPBOX_STYLE_VALUES.includes(value as MapStyleValue)
}

/**
 * Reads Mapbox credentials from browser storage, falling back to the build-time
 * public token for the token only. Styles that are not supported are ignored.
 */
export function readMapCredentials(): MapCredentialsFormValues {
  if (typeof window === 'undefined') return mapCredentialsDefaults

  const token =
    window.localStorage.getItem(MAPBOX_TOKEN_STORAGE_KEY) || process.env.NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN || ''

  const savedStyle = window.localStorage.getItem(MAPBOX_STYLE_STORAGE_KEY)

  return {
    mapboxToken: token,
    defaultMapStyle: isMapStyleValue(savedStyle) ? savedStyle : DEFAULT_MAP_STYLE
  }
}

export function writeMapCredentials({ mapboxToken, defaultMapStyle }: MapCredentialsFormValues): void {
  if (typeof window === 'undefined') return

  const clean = mapboxToken.trim()

  if (clean) window.localStorage.setItem(MAPBOX_TOKEN_STORAGE_KEY, clean)
  else window.localStorage.removeItem(MAPBOX_TOKEN_STORAGE_KEY)

  window.localStorage.setItem(MAPBOX_STYLE_STORAGE_KEY, defaultMapStyle)
}

export function healthChipLabel({ online, pingMs, checking }: HealthStatus): string {
  if (online) return pingMs === null ? 'AKTIF' : `AKTIF (${pingMs} ms)`
  if (checking) return 'MEMERIKSA...'

  return 'TIDAK TERHUBUNG'
}

export function reconcileSuccessMessage(orderNo: string, result: ReconcilePaymentResult): string {
  const status = result.status ? ` (Status: ${result.status})` : ''

  return `Konfirmasi manual untuk Order "${orderNo}" berhasil diproses Backend${status}!`
}
