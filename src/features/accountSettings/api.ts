import { apiClient } from '@/libs/api'

import type { AccountProfile, AccountSession, ProfileUpdateInput } from './types'

export const accountSettingsApi = {
  profile(): Promise<AccountProfile> {
    return apiClient.get<AccountProfile>('/me')
  },

  updateProfile(input: ProfileUpdateInput): Promise<AccountProfile> {
    return apiClient.patch<AccountProfile, ProfileUpdateInput>('/me', input)
  },

  /**
   * Demo-only helper: sign in as a seeded role account for multi-role review.
   * The backend endpoint is the regular login endpoint.
   */
  switchAccount(email: string, password: string): Promise<AccountSession> {
    return apiClient.post<AccountSession, { email: string; password: string }>('/auth/login', {
      email,
      password
    })
  }
}
