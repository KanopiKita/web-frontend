'use client'

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import { accountSettingsApi } from '../api'
import { accountSettingsQueryKeys } from '../queryKeys'
import type { AccountProfile, AccountSession, ProfileUpdateInput } from '../types'

export function useAccountSettings() {
  const queryClient = useQueryClient()

  const profileQuery = useQuery({
    queryKey: accountSettingsQueryKeys.profile(),
    queryFn: accountSettingsApi.profile,
    retry: 0
  })

  const updateProfile = useMutation<AccountProfile, Error, ProfileUpdateInput>({
    mutationFn: (input: ProfileUpdateInput) => accountSettingsApi.updateProfile(input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: accountSettingsQueryKeys.profile() })
  })

  const switchAccount = useMutation<AccountSession, Error, { email: string; password: string }>({
    mutationFn: ({ email, password }) => accountSettingsApi.switchAccount(email, password),
    retry: 0
  })

  return { profileQuery, updateProfile, switchAccount }
}
