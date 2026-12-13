'use client'

import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogTitle from '@mui/material/DialogTitle'

import type { TemplateJsonDialogProps } from '../types'

export default function TemplateJsonDialog({ template, onClose }: TemplateJsonDialogProps) {
  return (
    <Dialog open={Boolean(template)} onClose={onClose} maxWidth='sm' fullWidth>
      <DialogTitle sx={{ fontWeight: 700 }}>
        JSON Schema Form Template ({template?.taskType} v{template?.version})
      </DialogTitle>
      <DialogContent dividers>
        <Box
          component='pre'
          sx={{
            p: 2.5,
            bgcolor: 'text.primary',
            color: '#C8E66A',
            borderRadius: '10px',
            fontSize: '0.75rem',
            overflowX: 'auto',
            m: 0
          }}
        >
          {JSON.stringify(
            {
              task_type: template?.taskType,
              version: template?.version,
              status: template?.status,
              schema: template?.schema,
              evidence_rules: template?.evidenceRules
            },
            null,
            2
          )}
        </Box>
      </DialogContent>
      <DialogActions>
        <Button variant='contained' onClick={onClose} sx={{ bgcolor: '#176B4D', color: '#ffffff' }}>
          Tutup
        </Button>
      </DialogActions>
    </Dialog>
  )
}
