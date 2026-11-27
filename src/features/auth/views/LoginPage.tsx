'use client'

import AuthShell from '../components/AuthShell'
import LoginForm from '../components/LoginForm'
import { useLoginPage } from '../hooks/useLoginPage'
import { AUTH_LOGIN_BRAND } from '../lib'
import type { LoginPageProps } from '../types'

const LoginPage = ({ redirect }: LoginPageProps) => {
  const { form, onSubmit, isPending, errorMessage, showPassword, togglePassword } = useLoginPage({
    redirect
  })

  return (
    <AuthShell {...AUTH_LOGIN_BRAND}>
      <LoginForm
        form={form}
        onSubmit={onSubmit}
        isPending={isPending}
        errorMessage={errorMessage}
        showPassword={showPassword}
        togglePassword={togglePassword}
      />
    </AuthShell>
  )
}

export default LoginPage
