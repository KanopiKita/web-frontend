'use client'

import { useMutation, useQueryClient } from '@tanstack/react-query'

import { authApi } from '../api'
import { authQueryKeys } from '../queryKeys'
import type { AuthUser, LoginCredentials } from '../types'

export function useAuth() {
  const queryClient = useQueryClient()

  const login = useMutation({
    mutationFn: (credentials: LoginCredentials) => authApi.login(credentials),
    retry: 0
  })

  const fetchMe = () =>
    queryClient.fetchQuery<AuthUser>({
      queryKey: authQueryKeys.me(),
      queryFn: () => authApi.me(),
      staleTime: 0,
      retry: 0
    })

  return { login, fetchMe }
}
