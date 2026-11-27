'use client'

import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'

import { formatDate } from '@/utils/format'

import type { StatusStepProps } from '../types'

const StatusStep = ({
  application,
  onRefresh,
  onRevise,
  onContinue,
  isRefreshing
}: StatusStepProps) => {
  if (application.status === 'APPROVED') {
    return (
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
        <Alert severity='success'>Pengajuan Anda telah disetujui.</Alert>
        <Typography variant='body2'>Akses akun Anda sudah aktif.</Typography>
        <Button variant='contained' onClick={onContinue} sx={{ alignSelf: 'flex-start', textTransform: 'none' }}>
          Lanjut
        </Button>
      </Box>
    )
  }

  if (application.status === 'NEEDS_REVISION' || application.status === 'REJECTED') {
    return (
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
        <Alert severity={application.status === 'REJECTED' ? 'error' : 'warning'}>
          {application.status === 'REJECTED'
            ? 'Pengajuan Anda ditolak.'
            : 'Pengajuan Anda perlu diperbaiki.'}
        </Alert>

        {application.review_notes && (
          <Box sx={{ p: 2, bgcolor: 'action.hover', borderRadius: '10px' }}>
            <Typography variant='subtitle2' sx={{ fontWeight: 700 }}>
              Catatan Admin
            </Typography>
            <Typography variant='body2' sx={{ color: 'text.secondary', mt: 0.5 }}>
              {application.review_notes}
            </Typography>
          </Box>
        )}

        <Button variant='contained' onClick={onRevise} sx={{ alignSelf: 'flex-start', textTransform: 'none' }}>
          Perbaiki Pengajuan
        </Button>
      </Box>
    )
  }

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
      <Alert severity='info'>
        Pengajuan Anda sedang menunggu review admin. Anda tetap dapat menutup dialog ini dan
        melanjutkan nanti.
      </Alert>

      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
        <Typography variant='body2'>
          <strong>Diajukan:</strong> {formatDate(application.submitted_at)}
        </Typography>
        <Typography variant='body2'>
          <strong>Status:</strong> Menunggu review
        </Typography>
      </Box>

      <Button
        variant='outlined'
        onClick={onRefresh}
        disabled={isRefreshing}
        sx={{ alignSelf: 'flex-start', textTransform: 'none' }}
      >
        {isRefreshing ? 'Memuat...' : 'Muat Ulang Status'}
      </Button>
    </Box>
  )
}

export default StatusStep
