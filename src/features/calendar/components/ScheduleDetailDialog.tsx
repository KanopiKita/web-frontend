import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogTitle from '@mui/material/DialogTitle'
import Typography from '@mui/material/Typography'

import type { ScheduleDetailDialogProps } from '../types'

const ScheduleDetailDialog = ({ item, onClose, onStart, onCancel }: ScheduleDetailDialogProps) => {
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
          </>
        )}
      </DialogContent>
      <DialogActions sx={{ p: 3, justifyContent: 'space-between', flexWrap: 'wrap', gap: 1 }}>
        <Box sx={{ display: 'flex', gap: 1 }}>
          {item && (item.status === 'SCHEDULED' || item.status === 'PENDING') && (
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
          {item && item.status !== 'CANCELLED' && item.status !== 'COMPLETED' ? (
            <Button variant='outlined' color='error' onClick={() => onCancel(item)} sx={{ textTransform: 'none' }}>
              Batalkan Penugasan
            </Button>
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
