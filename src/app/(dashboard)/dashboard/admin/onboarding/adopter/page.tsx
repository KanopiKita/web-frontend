import type { Metadata } from 'next'

import AdminOnboardingPage from '@/features/onboarding/views/AdminOnboardingPage'

export const metadata: Metadata = {
  title: 'Verifikasi Adopter — Kanopi Kita',
  description: 'Review pengajuan onboarding adopter.'
}

const Page = () => {
  return <AdminOnboardingPage initialRoleFilter='ADOPTER' />
}

export default Page
