'use client'

import Button from '@mui/material/Button'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogTitle from '@mui/material/DialogTitle'
import Typography from '@mui/material/Typography'

import type { DeleteUserDialogProps } from '../types'

const DeleteUserDialog = ({ user, onClose, onConfirm, isPending }: DeleteUserDialogProps) => {
  return (
    <Dialog open={Boolean(user)} onClose={onClose} maxWidth='xs' fullWidth>
      <DialogTitle sx={{ fontWeight: 700, color: 'text.primary' }}>Hapus Akun Pengguna</DialogTitle>

      <DialogContent dividers sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
        <Typography variant='body2'>
          Akun <strong>{user?.name}</strong> ({user?.email}) akan dihapus dari daftar pengguna.
        </Typography>
        <Typography variant='body2' sx={{ color: 'text.secondary' }}>
          Sesi aktif dicabut, akses login ditutup, dan email lama dibebaskan. Riwayat operasional
          tetap disimpan untuk kebutuhan audit.
        </Typography>
      </DialogContent>

      <DialogActions sx={{ p: 3 }}>
        <Button onClick={onClose} sx={{ textTransform: 'none', color: 'text.secondary' }}>
          Batal
        </Button>
        <Button
          variant='contained'
          color='error'
          disabled={isPending}
          onClick={onConfirm}
          sx={{ textTransform: 'none', fontWeight: 600 }}
        >
          {isPending ? 'Menghapus...' : 'Hapus Akun'}
        </Button>
      </DialogActions>
    </Dialog>
  )
}

export default DeleteUserDialog
