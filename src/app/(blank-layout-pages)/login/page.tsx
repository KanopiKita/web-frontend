// Next Imports
import type { Metadata } from 'next'

// Component Imports
import LoginPageView from '@/features/auth/views/LoginPage'

export const metadata: Metadata = {
  title: 'Masuk — Kanopi Kita',
  description: 'Masuk ke portal web Kanopi Kita sesuai peran akun Anda'
}

type LoginRouteProps = {
  searchParams: Promise<{ redirect?: string | string[] }>
}

const LoginPage = async ({ searchParams }: LoginRouteProps) => {
  const { redirect } = await searchParams

  return <LoginPageView redirect={typeof redirect === 'string' ? redirect : undefined} />
}

export default LoginPage
