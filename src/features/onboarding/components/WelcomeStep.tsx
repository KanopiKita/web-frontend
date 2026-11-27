'use client'

import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'

import { ROLE_LABELS } from '../lib'
import type { WelcomeStepProps } from '../types'

const WelcomeStep = ({ application, onFinish }: WelcomeStepProps) => {
  const roleLabel = application.requested_role
    ? ROLE_LABELS[application.requested_role as keyof typeof ROLE_LABELS]
    : 'Pengguna'

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5, textAlign: 'center', py: 2 }}>
      <Box
        sx={{
          width: 64,
          height: 64,
          borderRadius: '50%',
          bgcolor: '#E7F3EC',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          mx: 'auto'
        }}
      >
        <i className='ri-checkbox-circle-fill' style={{ color: '#176B4D', fontSize: '2rem' }} />
      </Box>

      <div>
        <Typography variant='h5' sx={{ fontWeight: 700 }}>
          Selamat datang di Kanopi Kita
        </Typography>
        <Typography variant='body2' sx={{ color: 'text.secondary', mt: 1 }}>
          Onboarding selesai. Akun Anda terdaftar sebagai {roleLabel}.
        </Typography>
      </div>

      <Alert severity='success' sx={{ textAlign: 'left' }}>
        Anda sekarang dapat mengakses fitur sesuai peran yang telah disetujui.
      </Alert>

      <Button
        variant='contained'
        onClick={onFinish}
        sx={{ alignSelf: 'center', textTransform: 'none', fontWeight: 600, bgcolor: '#176B4D' }}
      >
        Masuk ke Dashboard
      </Button>
    </Box>
  )
}

export default WelcomeStep
