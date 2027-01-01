'use client'

import { useEffect, useState } from 'react'

import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogTitle from '@mui/material/DialogTitle'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'

import type { ScheduleDetailDialogProps } from '../types'

const CANCELLABLE_STATUSES = ['ASSIGNED', 'IN_PROGRESS', 'REVISION_REQUIRED']
const STARTABLE_STATUSES = ['ASSIGNED', 'IN_PROGRESS']

const ScheduleDetailDialog = ({
  item,
  canStart,
  canCancel,
  onClose,
  onStart,
  onCancel
}: ScheduleDetailDialogProps) => {
  const [confirmingCancel, setConfirmingCancel] = useState(false)
  const [reason, setReason] = useState('')
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    setConfirmingCancel(false)
    setReason('')
    setError(null)
  }, [item?.id])

  const submitCancel = () => {
    if (!item) return
    if (!reason.trim()) {
      setError('Alasan pembatalan wajib diisi.')
      return
    }
    onCancel(item, reason.trim())
  }

  return (
    <Dialog open={Boolean(item)} onClose={onClose} maxWidth='sm' fullWidth>
      <DialogTitle sx={{ fontWeight: 700, color: 'text.primary' }}>Detail Penugasan Lapangan</DialogTitle>
      <DialogContent dividers sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
        {item && (
          <>
            <Box sx={{ p: 2, bgcolor: 'action.hover', borderRadius: '8px' }}>
              <Typography variant='subtitle1' sx={{ fontWeight: 700, color: '#176B4D' }}>
                {item.code} — {item.title}
              </Typography>
              <Typography variant='caption' sx={{ color: 'text.secondary' }}>
                Tenggat: {item.date} • Status: {item.status}
              </Typography>
            </Box>
            <Typography variant='body2'>
              <strong>Kawasan:</strong> {item.area}
            </Typography>
            <Typography variant='body2'>
              <strong>Surveyor:</strong> {item.surveyor}
            </Typography>
            <Typography variant='body2'>
              <strong>Prioritas:</strong> {item.priority}
            </Typography>
            <Typography variant='body2'>
              <strong>Jumlah Submission Masuk:</strong> {item.submissionsCount} Laporan
            </Typography>

            {confirmingCancel && (
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5, mt: 1 }}>
                <Alert severity='warning'>
                  Batalkan penugasan ini? Surveyor tidak dapat melanjutkan tugas yang dibatalkan.
                </Alert>
                <TextField
                  fullWidth
                  multiline
                  minRows={2}
                  label='Alasan Pembatalan'
                  value={reason}
                  error={Boolean(error)}
                  helperText={error || 'Alasan tersimpan di audit log dan dikirim ke surveyor.'}
                  onChange={event => {
                    setReason(event.target.value)
                    setError(null)
                  }}
                />
              </Box>
            )}
          </>
        )}
      </DialogContent>
      <DialogActions sx={{ p: 3, justifyContent: 'space-between', flexWrap: 'wrap', gap: 1 }}>
        <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
          {item && canStart && STARTABLE_STATUSES.includes(item.status) && (
            <Button
              variant='contained'
              onClick={() => onStart(item)}
              sx={{
                bgcolor: '#21865B',
                color: '#fff',
                textTransform: 'none',
                fontWeight: 600,
                '&:hover': { bgcolor: '#176B4D' }
              }}
            >
              Mulai Tugas (IN_PROGRESS)
            </Button>
          )}
          {item && canCancel && CANCELLABLE_STATUSES.includes(item.status) && !confirmingCancel ? (
            <Button variant='outlined' color='error' onClick={() => setConfirmingCancel(true)} sx={{ textTransform: 'none' }}>
              Batalkan Penugasan
            </Button>
          ) : null}
          {confirmingCancel ? (
            <>
              <Button
                variant='contained'
                color='error'
                onClick={submitCancel}
                sx={{ textTransform: 'none', fontWeight: 600 }}
              >
                Konfirmasi Pembatalan
              </Button>
              <Button
                variant='outlined'
                onClick={() => {
                  setConfirmingCancel(false)
                  setReason('')
                  setError(null)
                }}
                sx={{ textTransform: 'none' }}
              >
                Batal
              </Button>
            </>
          ) : null}
        </Box>
        <Button
          variant='contained'
          onClick={onClose}
          sx={{ bgcolor: '#176B4D', color: '#ffffff', textTransform: 'none' }}
        >
          Tutup
        </Button>
      </DialogActions>
    </Dialog>
  )
}

export default ScheduleDetailDialog
