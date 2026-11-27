import { apiClient } from '@/libs/api'

import { normalizeEmail } from './lib'
import type { AuthSession, AuthUser, LoginCredentials } from './types'

export const authApi = {
  login(credentials: LoginCredentials): Promise<AuthSession> {
    return apiClient.post<AuthSession, LoginCredentials>('/auth/login', {
      email: normalizeEmail(credentials.email),
      password: credentials.password
    })
  },

  me(): Promise<AuthUser> {
    return apiClient.get<AuthUser>('/me')
  }
}
