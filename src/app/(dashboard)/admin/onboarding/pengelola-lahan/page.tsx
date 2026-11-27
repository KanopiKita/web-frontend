import type { Metadata } from 'next'

import AdminOnboardingPage from '@/features/onboarding/views/AdminOnboardingPage'

export const metadata: Metadata = {
  title: 'Verifikasi Pengelola Lahan — Kanopi Kita',
  description: 'Review pengajuan onboarding pengelola lahan.'
}

const Page = () => {
  return <AdminOnboardingPage roleFilter='AREA_OWNER' />
}

export default Page
