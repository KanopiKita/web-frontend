import type { FormEventHandler, ReactNode } from 'react'

import type { UseFormReturn } from 'react-hook-form'

import type { KanopiUser } from '@/types/kanopiTypes'

export type AuthUser = KanopiUser

export interface LoginCredentials {
  email: string
  password: string
}

export interface AuthSession {
  access_token: string
  refresh_token: string
  user: AuthUser
}

export interface LoginFormValues {
  email: string
  password: string
  remember: boolean
}

export interface LoginPageProps {
  redirect?: string
}

export interface LoginFormProps {
  form: UseFormReturn<LoginFormValues>
  onSubmit: FormEventHandler<HTMLFormElement>
  isPending: boolean
  errorMessage: string | null
  showPassword: boolean
  togglePassword: () => void
}

export type LoginPageController = LoginFormProps

export interface AuthShellProps {
  headline: string
  description: string
  points?: string[]
  panelWidth?: 'md' | 'lg'
  children: ReactNode
}

export interface AuthBrandPanelProps {
  headline: string
  description: string
  points?: string[]
}
