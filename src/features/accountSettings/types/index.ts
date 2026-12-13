import type { FormEventHandler } from 'react'

import type { UseFormReturn } from 'react-hook-form'
import type { z } from 'zod'

import type { KanopiRoleCode } from '@/libs/rbacConfig'
import type { KanopiUser } from '@/types/kanopiTypes'

import type { profileSchema } from '../schemas'

export type AccountProfile = KanopiUser

export type ProfileFormValues = z.infer<typeof profileSchema>

export interface ProfileUpdateInput {
  name: string
  phone: string | null
}

export interface AccountSession {
  access_token: string
  refresh_token: string
  user: AccountProfile
}

export interface DemoAccount {
  role: KanopiRoleCode
  label: string
  email: string
}

export interface AccountFeedback {
  type: 'success' | 'error'
  message: string
}

export interface AccountProfileCardProps {
  profile: AccountProfile
  form: UseFormReturn<ProfileFormValues>
  onSubmit: FormEventHandler<HTMLFormElement>
  isSaving: boolean
}

export interface AccountAccessPanelProps {
  demoSwitchEnabled: boolean
  accounts: DemoAccount[]
  currentEmail?: string
  switchingEmail: string | null
  onSwitch: (account: DemoAccount) => void
  capabilities: string[]
}

export interface AccountSettingsPageController {
  profile: AccountProfile | undefined
  loading: boolean
  error: string | null
  feedback: AccountFeedback | null
  form: UseFormReturn<ProfileFormValues>
  capabilities: string[]
  demoAccounts: DemoAccount[]
  demoSwitchEnabled: boolean
  switchingEmail: string | null
  isSaving: boolean
  submitProfile: FormEventHandler<HTMLFormElement>
  switchAccount: (account: DemoAccount) => void
  clearFeedback: () => void
  retry: () => void
}
