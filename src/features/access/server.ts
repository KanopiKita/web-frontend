import 'server-only'

import { serverApiClient } from '@/libs/api/apiServerClient'

import type { AccessPayload } from './types'

export function fetchServerAccess(token: string): Promise<AccessPayload> {
  return serverApiClient.get<AccessPayload>('/me/access', { token, timeout: 5_000 })
}
