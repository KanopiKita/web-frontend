import type { Metadata } from 'next'

import AdminOnboardingPage from '@/features/onboarding/views/AdminOnboardingPage'

export const metadata: Metadata = {
  title: 'Verifikasi Surveyor — Kanopi Kita',
  description: 'Review pengajuan onboarding surveyor.'
}

const Page = () => {
  return <AdminOnboardingPage initialRoleFilter='SURVEYOR' />
}

export default Page
