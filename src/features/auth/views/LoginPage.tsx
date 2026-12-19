'use client'

import AuthShell from '../components/AuthShell'
import LoginForm from '../components/LoginForm'
import { useLoginPage } from '../hooks/useLoginPage'
import { AUTH_LOGIN_BRAND } from '../lib'
import type { LoginPageProps } from '../types'
import MobileTunnelCard from '@/features/mobile-tunnel/components/MobileTunnelCard'
import { useMobileTunnel } from '@/features/mobile-tunnel/hooks/useMobileTunnel'

const LoginPage = ({ redirect }: LoginPageProps) => {
  const { form, onSubmit, isPending, errorMessage, showPassword, togglePassword } = useLoginPage({
    redirect
  })

  const mobileTunnel = useMobileTunnel()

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
      <MobileTunnelCard info={mobileTunnel.data ?? null} isLoading={mobileTunnel.isPending} />
    </AuthShell>
  )
}

export default LoginPage
