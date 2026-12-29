'use client'

import { useState } from 'react'

import { useRouter } from 'next/navigation'

import { useQueryClient } from '@tanstack/react-query'

import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'

import { clearStoredAuth, persistAuthSession } from '@/libs/auth/session'
import { getPostLoginPath, getSafeRedirectPath } from '@/libs/authRedirect'
import { broadcastRoleChange, normalizeRoleCode } from '@/libs/rbacConfig'

import { useAuth } from './useAuth'
import { getLoginErrorMessage, isEmailNotVerifiedError } from '../errors'
import { normalizeEmail } from '../lib'
import { loginSchema } from '../schemas'
import type { AuthUser, LoginFormValues, LoginPageController } from '../types'

type UseLoginPageOptions = {
  redirect?: string
}

export function useLoginPage({ redirect }: UseLoginPageOptions = {}): LoginPageController {
  const router = useRouter()
  const queryClient = useQueryClient()
  const { login, fetchMe } = useAuth()

  const [showPassword, setShowPassword] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  const form = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: '',
      password: '',
      remember: false
    },
    mode: 'onSubmit'
  })

  const togglePassword = () => setShowPassword(value => !value)

  const onSubmit = form.handleSubmit(async values => {
    setErrorMessage(null)
    // Bersihkan sisa sesi lama sebelum mencoba login agar request login tidak
    // membawa token/query stale dari akun sebelumnya.
    clearStoredAuth()
    queryClient.clear()

    const email = normalizeEmail(values.email)

    try {
      const session = await login.mutateAsync({ email, password: values.password })

      persistAuthSession(session, values.remember)
      queryClient.clear()
      sessionStorage.removeItem('kanopi_onboarding_dismissed')

      let user: AuthUser = session.user

      try {
        user = await fetchMe()
        persistAuthSession({ access_token: session.access_token, user }, values.remember)
      } catch {
        // Keep the login response as a fallback; proxy still verifies the session.
      }

      const role = user.active_role ?? user.role ?? null

      broadcastRoleChange({
        id: user.id,
        name: user.name || 'Pengguna Kanopi',
        email: user.email || email,
        role: normalizeRoleCode(role)
      })

      const destination = getSafeRedirectPath(
        redirect,
        getPostLoginPath(role)
      )

      form.reset()
      router.push(destination)
      router.refresh()
    } catch (error) {
      if (isEmailNotVerifiedError(error)) {
        router.push(`/verify-email?email=${encodeURIComponent(email)}`)

        return
      }

      setErrorMessage(getLoginErrorMessage(error))
    }
  })

  return {
    form,
    onSubmit,
    isPending: login.isPending,
    errorMessage,
    showPassword,
    togglePassword
  }
}
