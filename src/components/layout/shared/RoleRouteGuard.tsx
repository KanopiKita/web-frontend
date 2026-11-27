'use client'

import type { ReactNode } from 'react'

import { usePathname, useRouter } from 'next/navigation'

import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Typography from '@mui/material/Typography'
import Button from '@mui/material/Button'
import Box from '@mui/material/Box'
import Chip from '@mui/material/Chip'

import {
  useActiveRole,
  isRouteAllowedForRole,
  getAllowedRolesForRoute,
  ROLE_DEFINITIONS
} from '@/libs/rbacConfig'

export default function RoleRouteGuard({ children }: { children: ReactNode }) {
  const pathname = usePathname()
  const router = useRouter()
  const { role, roleDef, switchingRole, changeRole } = useActiveRole()

  const allowed = isRouteAllowedForRole(pathname, role)

  if (!allowed) {
    const allowedRoles = getAllowedRolesForRoute(pathname)
    const primaryAllowedRole = allowedRoles[0] || 'SUPERADMIN'
    const primaryAllowedDef = ROLE_DEFINITIONS[primaryAllowedRole]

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
              label={`Sesi Aktif: ${roleDef.label}`}
              size='small'
              sx={{
                bgcolor: roleDef.bgColor,
                color: roleDef.color,
                fontWeight: 700,
                border: `1px solid ${roleDef.borderColor}`
              }}
            />

            <Typography variant='h5' sx={{ fontWeight: 700, color: 'text.primary' }}>
              Halaman Ini Dibatasi Berdasarkan Hak Akses Peran
            </Typography>

            <Typography variant='body2' sx={{ color: 'text.secondary', maxWidth: 480, lineHeight: 1.6 }}>
              Peran Anda saat ini (<strong>{roleDef.label}</strong>) tidak memiliki izin akses untuk membuka halaman{' '}
              <code>{pathname}</code>. Halaman ini hanya dapat diakses oleh peran berikut:
            </Typography>

            <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', justifyContent: 'center' }}>
              {allowedRoles.map(r => {
                const def = ROLE_DEFINITIONS[r]

                return (
                  <Chip
                    key={r}
                    label={def.label}
                    size='small'
                    sx={{ bgcolor: def.bgColor, color: def.color, fontWeight: 700 }}
                  />
                )
              })}
            </Box>

            <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap', justifyContent: 'center', mt: 2 }}>
              <Button
                variant='contained'
                startIcon={<i className='ri-dashboard-line' />}
                onClick={() => router.push(role === 'USER' ? '/dashboard' : role === 'SURVEYOR' ? '/settings/account' : '/dashboard')}
                sx={{
                  bgcolor: '#176B4D',
                  color: '#ffffff',
                  textTransform: 'none',
                  fontWeight: 600,
                  '&:hover': { bgcolor: '#104D39' }
                }}
              >
                Kembali ke Dashboard Saya
              </Button>
              <Button
                variant='outlined'
                disabled={switchingRole || process.env.NEXT_PUBLIC_ENABLE_DEMO_ROLE_SWITCH !== 'true'}
                startIcon={<i className='ri-user-shared-line' />}
                onClick={() => changeRole(primaryAllowedRole)}
                sx={{
                  borderColor: primaryAllowedDef.color,
                  color: primaryAllowedDef.color,
                  textTransform: 'none',
                  fontWeight: 600
                }}
              >
                {switchingRole ? 'Mengalihkan Peran...' : `Beralih ke ${primaryAllowedDef.shortLabel}`}
              </Button>
            </Box>
          </CardContent>
        </Card>
      </Box>
    )
  }

  return <>{children}</>
}
