'use client'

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
          Akun Anda telah siap
        </Typography>
        <Typography variant='body2' sx={{ color: 'text.secondary', mt: 1 }}>
          Silakan nikmati akses Kanopi Kita sebagai {roleLabel}. Seluruh fitur sesuai peran Anda
          sudah dapat digunakan.
        </Typography>
      </div>

      <Button
        variant='contained'
        onClick={onFinish}
        sx={{ alignSelf: 'center', textTransform: 'none', fontWeight: 600, bgcolor: '#176B4D' }}
      >
        Mengerti
      </Button>
    </Box>
  )
}

export default WelcomeStep
