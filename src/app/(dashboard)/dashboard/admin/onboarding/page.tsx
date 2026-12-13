import type { Metadata } from 'next'

import AdminOnboardingPage from '@/features/onboarding/views/AdminOnboardingPage'

export const metadata: Metadata = {
  title: 'Verifikasi — Kanopi Kita',
  description: 'Review pengajuan onboarding dan verifikasi dokumen pemohon.'
}

const Page = () => {
  return <AdminOnboardingPage />
}

export default Page
