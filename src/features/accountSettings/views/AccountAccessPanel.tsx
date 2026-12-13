'use client'

import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import CardHeader from '@mui/material/CardHeader'
import Chip from '@mui/material/Chip'
import Typography from '@mui/material/Typography'

import type { AccountAccessPanelProps } from '../types'

const AccountAccessPanel = ({
  demoSwitchEnabled,
  accounts,
  currentEmail,
  switchingEmail,
  onSwitch,
  capabilities
}: AccountAccessPanelProps) => (
  <Box sx={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
    {demoSwitchEnabled && (
      <Card sx={{ borderRadius: '16px', border: '1px solid #DFE7E0' }}>
        <CardHeader
          title={
            <Typography variant='h6' sx={{ fontWeight: 700 }}>
              Pindah Sesi Akun Cepat (Multi-Role Test)
            </Typography>
          }
        />
        <CardContent sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
          <Typography variant='caption' sx={{ color: 'text.secondary', mb: 1 }}>
            Beralih peran untuk meninjau tampilan dashboard sesuai tingkat wewenang:
          </Typography>
          {accounts.map(account => {
            const isCurrent = currentEmail === account.email

            return (
              <Box
                key={account.email}
                sx={{
                  p: 2,
                  borderRadius: '12px',
                  border: isCurrent ? '2px solid #176B4D' : '1px solid #DFE7E0',
                  bgcolor: isCurrent ? '#F4FAF6' : '#FFFFFF',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: 2
                }}
              >
                <Box>
                  <Typography variant='body2' sx={{ fontWeight: 700, color: 'text.primary' }}>
                    {account.label}
                  </Typography>
                  <Typography variant='caption' sx={{ color: 'text.secondary' }}>
                    {account.email} • <strong>{account.role}</strong>
                  </Typography>
                </Box>
                {isCurrent ? (
                  <Chip label='Sesi Aktif' size='small' color='success' sx={{ fontWeight: 700 }} />
                ) : (
                  <Button
                    size='small'
                    variant='outlined'
                    disabled={Boolean(switchingEmail)}
                    onClick={() => onSwitch(account)}
                    sx={{ borderColor: '#176B4D', color: '#176B4D', fontWeight: 600 }}
                  >
                    {switchingEmail === account.email ? '...' : 'Gunakan'}
                  </Button>
                )}
              </Box>
            )
          })}
        </CardContent>
      </Card>
    )}

    <Card sx={{ borderRadius: '16px', border: '1px solid #DFE7E0' }}>
      <CardHeader
        title={
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <Typography variant='h6' sx={{ fontWeight: 700 }}>
              Kapabilitas RBAC Aktif
            </Typography>
            <Chip
              label={`${capabilities.length} Izin`}
              size='small'
              sx={{ bgcolor: '#E7F3EC', color: '#176B4D', fontWeight: 700 }}
            />
          </Box>
        }
      />
      <CardContent>
        {capabilities.length ? (
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
            {capabilities.map(capability => (
              <Chip
                key={capability}
                label={capability}
                size='small'
                sx={{
                  bgcolor: 'action.hover',
                  border: '1px solid #C6E3D2',
                  color: '#176B4D',
                  fontWeight: 600,
                  fontFamily: 'monospace'
                }}
              />
            ))}
          </Box>
        ) : (
          <Typography variant='body2' sx={{ color: 'text.secondary' }}>
            Belum ada kapabilitas aktif untuk akun ini.
          </Typography>
        )}
      </CardContent>
    </Card>
  </Box>
)

export default AccountAccessPanel
