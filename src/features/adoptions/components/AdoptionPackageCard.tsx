'use client'

import Box from '@mui/material/Box'
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Chip from '@mui/material/Chip'
import Typography from '@mui/material/Typography'

import type { AdoptionPackageCardProps } from '../types'

export default function AdoptionPackageCard({ pkg }: AdoptionPackageCardProps) {
  return (
    <Card sx={{ borderRadius: '16px', border: '1px solid #DFE7E0' }}>
      <CardContent>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 1.5 }}>
          <Typography variant='h6' sx={{ fontWeight: 700, color: 'text.primary' }}>
            {pkg.name}
          </Typography>
          <Chip
            label={pkg.active ? 'Aktif' : 'Non-aktif'}
            size='small'
            color='success'
            sx={{ fontWeight: 600 }}
          />
        </Box>
        <Typography variant='h4' sx={{ color: '#176B4D', fontWeight: 800, my: 1 }}>
          Rp {Number(pkg.amount).toLocaleString('id-ID')}
        </Typography>
        <Typography variant='caption' sx={{ color: 'text.secondary', display: 'block' }}>
          Kuota Nama Sertifikat: {pkg.minNames} - {pkg.maxNames} Orang • Versi Polis: v{pkg.policyVersion}
        </Typography>
      </CardContent>
    </Card>
  )
}
