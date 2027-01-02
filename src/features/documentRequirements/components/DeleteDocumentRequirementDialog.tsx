'use client'

import Button from '@mui/material/Button'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogTitle from '@mui/material/DialogTitle'
import Typography from '@mui/material/Typography'

import type { DeleteDocumentRequirementDialogProps } from '../types'

export default function DeleteDocumentRequirementDialog({
  requirement,
  isPending,
  onClose,
  onConfirm
}: DeleteDocumentRequirementDialogProps) {
  return (
    <Dialog open={Boolean(requirement)} onClose={onClose} maxWidth='xs' fullWidth>
      <DialogTitle sx={{ fontWeight: 700 }}>Hapus Persyaratan Dokumen?</DialogTitle>
      <DialogContent dividers>
        <Typography variant='body2'>
          Persyaratan <strong>{requirement?.name}</strong> akan dihapus dan tidak lagi tampil pada
          onboarding baru. Dokumen yang sudah dikirim pelamar tetap tersimpan di pengajuan lama.
        </Typography>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} disabled={isPending} sx={{ textTransform: 'none' }}>
          Batal
        </Button>
        <Button
          color='error'
          variant='contained'
          onClick={onConfirm}
          disabled={isPending}
          sx={{ textTransform: 'none', fontWeight: 600 }}
        >
          {isPending ? 'Memproses...' : 'Hapus Persyaratan'}
        </Button>
      </DialogActions>
    </Dialog>
  )
}
