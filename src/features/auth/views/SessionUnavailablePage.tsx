'use client'

import { Box, Button, Card, CardContent, Stack, Typography } from '@mui/material'
import { getSafeRedirectPath } from '@/libs/authRedirect'
import type { LoginPageProps } from '../types'

export default function SessionUnavailablePage({ redirect }: LoginPageProps) {
  const destination = getSafeRedirectPath(redirect, '/dashboard')

  return (
    <Box
      component='main'
      sx={{ minHeight: '100dvh', display: 'grid', placeItems: 'center', p: 4, bgcolor: 'background.default' }}
    >
      <Card sx={{ maxWidth: 480, width: '100%' }}>
        <CardContent sx={{ p: 6 }}>
          <Stack spacing={3} alignItems='center' textAlign='center'>
            <Box aria-hidden='true' sx={{ color: 'warning.main', fontSize: 56 }}>
              <i className='ri-wifi-off-line' />
            </Box>
            <Typography component='h1' variant='h5'>
              Koneksi sementara terganggu
            </Typography>
            <Typography color='text.secondary'>
              Kami belum dapat memeriksa sesi Anda. Layanan mungkin sedang dimulai ulang atau koneksi sedang terputus.
            </Typography>
            <Typography variant='body2' color='text.secondary'>
              Sesi Anda tetap tersimpan. Tunggu sebentar, lalu coba lagi untuk melanjutkan.
            </Typography>
            <Button fullWidth variant='contained' href={destination}>
              Coba Lagi
            </Button>
            <Button fullWidth variant='text' href='/login'>
              Ke Halaman Masuk
            </Button>
          </Stack>
        </CardContent>
      </Card>
    </Box>
  )
}
