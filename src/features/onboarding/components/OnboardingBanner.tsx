'use client'

import Alert from '@mui/material/Alert'
import Button from '@mui/material/Button'

import { useOnboardingContext } from './OnboardingProvider'

const MESSAGES = {
  NOT_STARTED: 'Lengkapi informasi akun Anda untuk membuka fitur operasional.',
  DRAFT: 'Onboarding Anda belum selesai. Lanjutkan pengisian informasi.',
  PENDING: 'Pengajuan onboarding sedang direview admin.',
  NEEDS_REVISION: 'Admin meminta perbaikan data onboarding Anda.',
  REJECTED: 'Pengajuan onboarding ditolak. Silakan ajukan ulang.',
  APPROVED: ''
} as const

const OnboardingBanner = () => {
  const { status, openOnboarding } = useOnboardingContext()

  if (!status || status === 'APPROVED') return null

  return (
    <Alert
      severity={status === 'REJECTED' ? 'error' : status === 'PENDING' ? 'info' : 'warning'}
      action={
        <Button
          color='inherit'
          size='small'
          onClick={openOnboarding}
          sx={{ fontWeight: 800, textTransform: 'none' }}
        >
          {status === 'PENDING' ? 'Lihat Status' : 'Lengkapi Sekarang'}
        </Button>
      }
      sx={{
        bgcolor: status === 'REJECTED' ? '#FDE2E2' : status === 'PENDING' ? '#E3F1FB' : '#FFF0C2',
        color: status === 'REJECTED' ? '#8F1D1D' : status === 'PENDING' ? '#174E7A' : '#5A3D00',
        border: '1px solid',
        borderColor: status === 'REJECTED' ? '#E9A6A6' : status === 'PENDING' ? '#A9CDE8' : '#D9A400',
        borderRadius: '12px',
        '& .MuiAlert-icon': {
          color: status === 'REJECTED' ? '#B42323' : status === 'PENDING' ? '#1F6398' : '#7A5400'
        },
        '& .MuiAlert-message': { fontWeight: 600 },
        '& .MuiAlert-action': { alignItems: 'center' }
      }}
    >
      {MESSAGES[status]}
    </Alert>
  )
}

export default OnboardingBanner
