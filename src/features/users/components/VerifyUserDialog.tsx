'use client'

import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogTitle from '@mui/material/DialogTitle'
import Typography from '@mui/material/Typography'

import { StatusChip } from '@/components/ui'

import {
  getRoleMeta,
  getVerificationLabel,
  getVerificationTone
} from '../lib'
import type { VerifyUserDialogProps } from '../types'

const VerifyUserDialog = ({ user, onClose, onVerify, isPending }: VerifyUserDialogProps) => {
  const role = getRoleMeta(user?.role)

  return (
    <Dialog open={Boolean(user)} onClose={onClose} maxWidth='sm' fullWidth>
      <DialogTitle sx={{ fontWeight: 700, color: 'text.primary' }}>
        Kelola Verifikasi Akun
      </DialogTitle>

      <DialogContent dividers sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
        {user && (
          <>
            <Box sx={{ p: 2, bgcolor: 'action.hover', borderRadius: '8px' }}>
              <Typography variant='subtitle1' sx={{ fontWeight: 700, color: '#176B4D' }}>
                {user.name}
              </Typography>
              <Typography variant='caption' sx={{ color: 'text.secondary' }}>
                {user.email}
              </Typography>
            </Box>

            <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
              <StatusChip label={role.label} tone={role.tone} />
              <StatusChip
                label={getVerificationLabel(user.verificationStatus)}
                tone={getVerificationTone(user.verificationStatus)}
              />
            </Box>

            <Typography variant='body2' sx={{ color: 'text.secondary' }}>
              Organisasi: <strong>{user.organization}</strong>
            </Typography>
          </>
        )}
      </DialogContent>

      <DialogActions sx={{ p: 3, gap: 1 }}>
        <Button onClick={onClose} sx={{ textTransform: 'none', color: 'text.secondary' }}>
          Tutup
        </Button>
        <Button
          variant='outlined'
          color='error'
          disabled={isPending}
          onClick={() => onVerify('REJECTED')}
          sx={{ textTransform: 'none' }}
        >
          Tangguhkan / Tolak
        </Button>
        <Button
          variant='contained'
          disabled={isPending}
          onClick={() => onVerify('VERIFIED')}
          sx={{ bgcolor: '#176B4D', color: '#ffffff', textTransform: 'none', fontWeight: 600 }}
        >
          Setujui Verifikasi
        </Button>
      </DialogActions>
    </Dialog>
  )
}

export default VerifyUserDialog
