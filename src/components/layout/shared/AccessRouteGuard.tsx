'use client'

import type { ReactNode } from 'react'

import { usePathname } from 'next/navigation'

import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Typography from '@mui/material/Typography'
import Button from '@mui/material/Button'
import Box from '@mui/material/Box'
import Chip from '@mui/material/Chip'
import Skeleton from '@mui/material/Skeleton'

import { useAccess } from '@/features/access/hooks/useAccess'
import { isRouteAllowed } from '@/features/access/lib'

export default function AccessRouteGuard({ children }: { children: ReactNode }) {
  const pathname = usePathname()
  const { access, isLoading } = useAccess()

  if (isLoading) {
    return (
      <Box className='p-6'>
        <Skeleton variant='text' width={260} height={40} />
        <Skeleton variant='rounded' height={220} className='mt-6' />
      </Box>
    )
  }

  if (!isRouteAllowed(access, pathname)) {
    const primaryRole = access?.roles[0]

    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', py: 8, px: 2 }}>
        <Card
          sx={{
            maxWidth: 620,
            width: '100%',
            borderRadius: '18px',
            border: '1px solid #DFE7E0',
            textAlign: 'center'
          }}
        >
          <CardContent sx={{ p: { xs: 4, md: 6 }, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2.5 }}>
            <Box
              sx={{
                width: 64,
                height: 64,
                borderRadius: '50%',
                bgcolor: '#FDECEC',
                color: '#D94B4B',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
            >
              <i className='ri-lock-password-line' style={{ fontSize: '2rem' }} />
            </Box>

            <Chip
              label={`Sesi Aktif: ${primaryRole?.name ?? primaryRole?.code ?? 'Pengguna'}`}
              size='small'
              sx={{ bgcolor: '#E7F3EC', color: '#176B4D', fontWeight: 700 }}
            />

            <Typography variant='h5' sx={{ fontWeight: 700, color: 'text.primary' }}>
              Halaman Ini Dibatasi Berdasarkan Hak Akses
            </Typography>

            <Typography variant='body2' sx={{ color: 'text.secondary', maxWidth: 480, lineHeight: 1.6 }}>
              Peran Anda saat ini tidak memiliki permission untuk membuka halaman <code>{pathname}</code>. Hubungi
              administrator untuk mendapatkan akses.
            </Typography>

            <Button
              variant='contained'
              startIcon={<i className='ri-dashboard-line' />}
              onClick={() => window.location.assign('/dashboard')}
              sx={{
                bgcolor: '#176B4D',
                color: '#ffffff',
                textTransform: 'none',
                fontWeight: 600,
                '&:hover': { bgcolor: '#104D39' }
              }}
            >
              Kembali ke Dashboard
            </Button>
          </CardContent>
        </Card>
      </Box>
    )
  }

  return <>{children}</>
}
