'use client'

import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Card from '@mui/material/Card'
import Typography from '@mui/material/Typography'

import { ROLE_OPTIONS } from '../lib'
import type { RoleStepProps } from '../types'

const RoleStep = ({ value, error, onChange }: RoleStepProps) => {
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
      <Box>
        <Typography variant='h6' sx={{ fontWeight: 700 }}>
          Anda ingin mendaftar sebagai apa?
        </Typography>
        <Typography variant='body2' sx={{ color: 'text.secondary', mt: 0.5 }}>
          Peran menentukan formulir dan proses verifikasi berikutnya.
        </Typography>
      </Box>

      {error && <Alert severity='error'>{error}</Alert>}

      <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: { xs: '1fr', md: 'repeat(3, 1fr)' } }}>
        {ROLE_OPTIONS.map(option => {
          const selected = value === option.value

          return (
            <Card
              key={option.value}
              variant='outlined'
              onClick={() => onChange(option.value)}
              sx={{
                p: 2.5,
                cursor: 'pointer',
                borderRadius: '14px',
                borderColor: selected ? '#176B4D' : 'divider',
                bgcolor: selected ? '#F0F9F4' : 'background.paper',
                boxShadow: selected ? '0 0 0 1px #176B4D inset' : 'none',
                transition: 'all 160ms ease'
              }}
            >
              <Box
                sx={{
                  width: 42,
                  height: 42,
                  borderRadius: '10px',
                  bgcolor: '#E7F3EC',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  mb: 1.5
                }}
              >
                <i className={option.icon} style={{ color: '#176B4D', fontSize: '1.3rem' }} />
              </Box>
              <Typography variant='subtitle1' sx={{ fontWeight: 700 }}>
                {option.title}
              </Typography>
              <Typography variant='body2' sx={{ color: 'text.secondary', mt: 0.5 }}>
                {option.description}
              </Typography>
            </Card>
          )
        })}
      </Box>
    </Box>
  )
}

export default RoleStep
