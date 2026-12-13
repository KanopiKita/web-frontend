'use client'

import Button from '@mui/material/Button'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogTitle from '@mui/material/DialogTitle'
import Typography from '@mui/material/Typography'

import type { DeleteSpeciesDialogProps } from '../types'

export default function DeleteSpeciesDialog({ species, isPending, onClose, onConfirm }: DeleteSpeciesDialogProps) {
  return (
    <Dialog open={Boolean(species)} onClose={onClose} maxWidth='xs' fullWidth>
      <DialogTitle sx={{ fontWeight: 700 }}>Hapus Spesies?</DialogTitle>
      <DialogContent dividers>
        <Typography variant='body2'>
          Spesies <strong>{species?.localName}</strong> ({species?.scientificName}) akan dihapus dari katalog. Jika
          spesies masih dipakai oleh pohon atau template, data akan dinonaktifkan agar referensi tetap aman.
        </Typography>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} disabled={isPending}>
          Batal
        </Button>
        <Button color='error' variant='contained' onClick={onConfirm} disabled={isPending}>
          {isPending ? 'Memproses...' : 'Hapus Spesies'}
        </Button>
      </DialogActions>
    </Dialog>
  )
}
