'use client'

import { useEffect, useState } from 'react'

import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'

import { persistAuthSession } from '@/libs/auth/session'
import { broadcastRoleChange, normalizeRoleCode } from '@/libs/rbacConfig'

import { useAccountSettings } from './useAccountSettings'
import { getAccountSettingsErrorMessage } from '../errors'
import {
  DEMO_ACCOUNTS,
  isDemoRoleSwitchEnabled,
  toProfileFormValues,
  toProfileUpdateInput
} from '../lib'
import { profileSchema } from '../schemas'
import type {
  AccountFeedback,
  AccountSettingsPageController,
  DemoAccount,
  ProfileFormValues
} from '../types'

// Seeded demo accounts share the same development password.
const DEMO_ACCOUNT_PASSWORD = 'Password123!'

export function useAccountSettingsPage(): AccountSettingsPageController {
  const { profileQuery, updateProfile, switchAccount } = useAccountSettings()
  const [feedback, setFeedback] = useState<AccountFeedback | null>(null)
  const [switchingEmail, setSwitchingEmail] = useState<string | null>(null)

  const form = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: { name: '', phone: '' }
  })

  const {
    reset,
    handleSubmit,
    formState: { isSubmitting }
  } = form

  const profile = profileQuery.data

  useEffect(() => {
    if (profile) reset(toProfileFormValues(profile))
  }, [profile, reset])

  const submitProfile = handleSubmit(async values => {
    if (!profile?.id) return

    setFeedback(null)

    try {
      await updateProfile.mutateAsync(toProfileUpdateInput(values))
      setFeedback({ type: 'success', message: 'Profil akun Anda berhasil diperbarui!' })
    } catch (error) {
      setFeedback({
        type: 'error',
        message: getAccountSettingsErrorMessage(error, 'Gagal menyimpan perubahan profil.')
      })
    }
  })

  const handleSwitchAccount = async (account: DemoAccount) => {
    if (!isDemoRoleSwitchEnabled()) return

    setSwitchingEmail(account.email)
    setFeedback(null)

    try {
      const session = await switchAccount.mutateAsync({
        email: account.email,
        password: DEMO_ACCOUNT_PASSWORD
      })

      if (session.access_token) {
        persistAuthSession(
          { access_token: session.access_token, refresh_token: session.refresh_token, user: session.user },
          true
        )
        broadcastRoleChange({
          id: session.user?.id,
          name: session.user?.name || account.label,
          email: session.user?.email || account.email,
          role: normalizeRoleCode(session.user?.role)
        })
      }

      setFeedback({
        type: 'success',
        message: `Sesi aktif berhasil beralih ke akun ${account.label} (${account.email}).`
      })
      await profileQuery.refetch()
    } catch (error) {
      setFeedback({
        type: 'error',
        message: getAccountSettingsErrorMessage(error, 'Gagal mengganti sesi akun.')
      })
    } finally {
      setSwitchingEmail(null)
    }
  }

  const demoSwitchEnabled = isDemoRoleSwitchEnabled()

  return {
    profile,
    loading: profileQuery.isPending,
    error: profileQuery.error
      ? getAccountSettingsErrorMessage(profileQuery.error, 'Gagal memuat profil pengguna.')
      : null,
    feedback,
    form,
    capabilities: profile?.capabilities ?? [],
    demoAccounts: demoSwitchEnabled ? DEMO_ACCOUNTS : [],
    demoSwitchEnabled,
    switchingEmail,
    isSaving: updateProfile.isPending || isSubmitting,
    submitProfile,
    switchAccount: account => {
      void handleSwitchAccount(account)
    },
    clearFeedback: () => setFeedback(null),
    retry: () => {
      void profileQuery.refetch()
    }
  }
}
