'use client'

import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import CardHeader from '@mui/material/CardHeader'
import Chip from '@mui/material/Chip'
import Typography from '@mui/material/Typography'

import { healthChipLabel } from '../lib'
import type { ServiceHealthCardProps } from '../types'

const ServiceHealthCard = ({ endpoint, online, pingMs, checking, onCheck }: ServiceHealthCardProps) => {
  return (
    <Card sx={{ borderRadius: '16px', border: '1px solid #DFE7E0' }}>
      <CardHeader
        title={
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <Typography variant='h6' sx={{ fontWeight: 700 }}>
              Status Layanan & Server
            </Typography>
            <Chip
              label={healthChipLabel({ online, pingMs, checking })}
              size='small'
              color={online ? 'success' : checking ? 'info' : 'error'}
              sx={{ fontWeight: 700 }}
            />
          </Box>
        }
      />
      <CardContent sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
        <Box sx={{ p: 2, bgcolor: 'action.hover', borderRadius: '10px', border: '1px solid #DFE7E0' }}>
          <Typography variant='caption' sx={{ color: 'text.secondary', display: 'block' }}>
            Tautan Layanan Data:
          </Typography>
          <Typography variant='body2' sx={{ fontWeight: 700, color: '#176B4D', fontFamily: 'monospace' }}>
            {endpoint}
          </Typography>
        </Box>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Typography variant='caption' sx={{ color: 'text.secondary' }}>
            Layanan Pemetaan & Basis Data: <strong>{online ? 'Aktif & Terhubung' : 'Tidak Terhubung'}</strong>
          </Typography>
          <Button
            size='small'
            variant='outlined'
            disabled={checking}
            onClick={onCheck}
            sx={{ borderColor: '#176B4D', color: '#176B4D', fontWeight: 600 }}
          >
            {checking ? 'Memeriksa...' : 'Cek Koneksi'}
          </Button>
        </Box>
      </CardContent>
    </Card>
  )
}

export default ServiceHealthCard
