// Next Imports
import type { Metadata } from 'next'

// Component Imports
import VerifyEmail from '@views/VerifyEmail'

export const metadata: Metadata = {
  title: 'Verifikasi Email — Kanopi Kita',
  description: 'Verifikasi email untuk mengaktifkan akun Kanopi Kita'
}

const VerifyEmailPage = () => {
  return <VerifyEmail />
}

export default VerifyEmailPage
