'use client'

import Button from '@mui/material/Button'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogTitle from '@mui/material/DialogTitle'
import Typography from '@mui/material/Typography'

import type { DeletePackageDialogProps } from '../types'

export default function DeletePackageDialog({ pkg, pending, onClose, onConfirm }: DeletePackageDialogProps) {
  return (
    <Dialog open={Boolean(pkg)} onClose={onClose} maxWidth='xs' fullWidth>
      <DialogTitle>Hapus Paket Adopsi?</DialogTitle>
      <DialogContent dividers>
        <Typography variant='body2'>
          Paket <strong>{pkg?.name}</strong> akan dihapus. Jika paket sudah dipakai transaksi, paket akan dinonaktifkan
          agar riwayat transaksi tetap aman.
        </Typography>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} disabled={pending}>
          Batal
        </Button>
        <Button color='error' variant='contained' onClick={onConfirm} disabled={pending}>
          {pending ? 'Memproses...' : 'Hapus Paket'}
        </Button>
      </DialogActions>
    </Dialog>
  )
}
