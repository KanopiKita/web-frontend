'use client'

import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogTitle from '@mui/material/DialogTitle'
import MenuItem from '@mui/material/MenuItem'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'

import { StatusChip } from '@/components/ui'

import { getSeverityMeta, getTriageMeta } from '../lib'
import type { TriageIncidentDialogProps } from '../types'

const TriageIncidentDialog = ({
  incident,
  surveyors,
  assigneeId,
  onAssigneeChange,
  onClose,
  onTriage,
  isPending
}: TriageIncidentDialogProps) => {
  const severity = incident ? getSeverityMeta(incident.severity) : null
  const triage = incident ? getTriageMeta(incident.triageStatus) : null

  return (
    <Dialog open={Boolean(incident)} onClose={onClose} maxWidth='sm' fullWidth>
      <DialogTitle sx={{ fontWeight: 700, color: 'text.primary' }}>
        Keputusan Triage Insiden
      </DialogTitle>

      <DialogContent dividers sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
        <TextField
          select
          fullWidth
          label='Surveyor untuk Inspeksi'
          value={assigneeId}
          onChange={event => onAssigneeChange(event.target.value)}
          disabled={surveyors.length === 0}
          helperText={surveyors.length === 0 ? 'Belum ada surveyor aktif.' : undefined}
        >
          {surveyors.map(surveyor => (
            <MenuItem key={surveyor.id} value={surveyor.id}>
              {surveyor.name}
            </MenuItem>
          ))}
        </TextField>

        {incident && severity && triage && (
          <>
            <Box sx={{ p: 2, bgcolor: '#FDECEC', borderRadius: '8px' }}>
              <Typography variant='subtitle1' sx={{ fontWeight: 700, color: '#D94B4B' }}>
                {incident.ticketCode} - Pohon {incident.treeCode}
              </Typography>
              <Typography variant='caption' sx={{ color: 'text.secondary' }}>
                Lokasi: {incident.area} - Pelapor: {incident.reportedBy}
              </Typography>
            </Box>

            <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
              <StatusChip label={severity.label} tone={severity.tone} />
              <StatusChip label={triage.label} tone={triage.tone} />
            </Box>

            <Typography variant='body2' sx={{ color: 'text.primary' }}>
              <strong>Temuan:</strong> {incident.description}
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
          disabled={isPending || !assigneeId || incident?.triageStatus !== 'REPORTED'}
          onClick={() => onTriage('INSPECTION_ASSIGNED')}
          sx={{ borderColor: '#D99A25', color: '#D99A25', textTransform: 'none', fontWeight: 600 }}
        >
          Tugaskan Inspeksi
        </Button>
        <Button
          variant='contained'
          disabled={isPending || incident?.triageStatus === 'RESOLVED'}
          onClick={() => onTriage('RESOLVED')}
          sx={{
            bgcolor: '#176B4D',
            color: '#ffffff',
            textTransform: 'none',
            fontWeight: 600,
            '&:hover': { bgcolor: '#104D39' }
          }}
        >
          Tandai Selesai
        </Button>
      </DialogActions>
    </Dialog>
  )
}

export default TriageIncidentDialog
