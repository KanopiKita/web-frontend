import Button from '@mui/material/Button'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogTitle from '@mui/material/DialogTitle'

import type { FormDialogProps } from './types'

const FormDialog = ({
  open,
  title,
  onClose,
  onSubmit,
  submitting = false,
  submitLabel,
  submittingLabel = 'Menyimpan...',
  submitColor = 'primary',
  maxWidth = 'sm',
  children
}: FormDialogProps) => {
  return (
    <Dialog open={open} onClose={onClose} maxWidth={maxWidth} fullWidth>
      <form onSubmit={onSubmit}>
        <DialogTitle sx={{ fontWeight: 700, color: 'text.primary' }}>{title}</DialogTitle>

        <DialogContent dividers sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
          {children}
        </DialogContent>

        <DialogActions sx={{ p: 3, gap: 1 }}>
          <Button onClick={onClose} sx={{ textTransform: 'none', color: 'text.secondary' }}>
            Batal
          </Button>
          <Button
            type='submit'
            variant='contained'
            color={submitColor}
            disabled={submitting}
            sx={{
              textTransform: 'none',
              fontWeight: 600,
              ...(submitColor === 'primary' && {
                bgcolor: '#176B4D',
                '&:hover': { bgcolor: '#104D39' }
              })
            }}
          >
            {submitting ? submittingLabel : submitLabel}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  )
}

export default FormDialog
