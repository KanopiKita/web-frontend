'use client'

import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogTitle from '@mui/material/DialogTitle'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'

import type { ReviewBatchDialogProps } from '../types'

const ReviewBatchDialog = ({
  batch,
  notes,
  submitting,
  onNotesChange,
  onClose,
  onDecision
}: ReviewBatchDialogProps) => {
  return (
    <Dialog open={Boolean(batch)} onClose={onClose} maxWidth='sm' fullWidth>
      <DialogTitle sx={{ fontWeight: 700, color: 'text.primary' }}>
        Review Pengiriman Batch Survei Lapangan
      </DialogTitle>
      <DialogContent dividers sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
        {batch && (
          <>
            <Box sx={{ p: 2, bgcolor: 'action.hover', borderRadius: '8px' }}>
              <Typography variant='subtitle1' sx={{ fontWeight: 700, color: '#176B4D' }}>
                {batch.batchId} ({batch.assignmentCode})
              </Typography>
              <Typography variant='caption' sx={{ color: 'text.secondary' }}>
                Kawasan: {batch.area} • Petugas: {batch.surveyor}
              </Typography>
            </Box>

            <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 2 }}>
              <Box>
                <Typography variant='caption' sx={{ color: 'text.secondary' }}>
                  Pohon Utama
                </Typography>
                <Typography variant='body2' sx={{ fontWeight: 600 }}>
                  {batch.treeCode} ({batch.totalTreesSubmitted ?? '-'} Pohon)
                </Typography>
              </Box>
              <Box>
                <Typography variant='caption' sx={{ color: 'text.secondary' }}>
                  Dimensi Sampel
                </Typography>
                <Typography variant='body2' sx={{ fontWeight: 600 }}>
                  DBH {batch.diameterCm ?? '-'} cm • Tinggi {batch.heightM ?? '-'} m
                </Typography>
              </Box>
            </Box>

            <Box>
              <Typography variant='caption' sx={{ color: 'text.secondary' }}>
                Catatan Lapangan Surveyor:
              </Typography>
              <Typography variant='body2' sx={{ fontStyle: 'italic', mt: 0.5 }}>
                {batch.notes}
              </Typography>
            </Box>

            <TextField
              fullWidth
              multiline
              rows={2}
              label='Catatan Reviewer (Opsional)'
              placeholder='Masukkan alasan persetujuan atau instruksi revisi...'
              value={notes}
              onChange={event => onNotesChange(event.target.value)}
            />
          </>
        )}
      </DialogContent>
      <DialogActions sx={{ p: 3, gap: 1 }}>
        <Button onClick={onClose} sx={{ color: 'text.secondary' }}>
          Batal
        </Button>
        <Button
          variant='outlined'
          disabled={submitting}
          onClick={() => onDecision('REVISION_REQUIRED')}
          sx={{ borderColor: '#D94B4B', color: '#D94B4B' }}
        >
          Minta Revisi
        </Button>
        <Button
          variant='contained'
          disabled={submitting}
          onClick={() => onDecision('APPROVED')}
          sx={{ bgcolor: '#176B4D', color: '#ffffff', fontWeight: 600 }}
        >
          {submitting ? 'Menyimpan...' : 'Setujui Batch'}
        </Button>
      </DialogActions>
    </Dialog>
  )
}

export default ReviewBatchDialog
