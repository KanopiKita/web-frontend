'use client'

import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Grid from '@mui/material/Grid'
import MenuItem from '@mui/material/MenuItem'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'

import ActivityTimeline from '../components/ActivityTimeline'
import AuditLogTable from '../components/AuditLogTable'
import { useAuditLogPage } from '../hooks/useAuditLogPage'
import { AUDIT_MODULE_FILTERS } from '../lib'
import type { AuditModuleFilter } from '../types'

const AuditLogPage = () => {
  const page = useAuditLogPage()

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 5, maxWidth: '100%' }}>
      {page.error && <Alert severity='error'>{page.error}</Alert>}
      {!page.loading && !page.error && page.events.length === 0 && (
        <Alert severity='info'>Belum ada rekaman audit tersimpan.</Alert>
      )}

      <Box
        sx={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 2
        }}
      >
        <Box sx={{ flex: '1 1 320px' }}>
          <Typography variant='h5' sx={{ fontWeight: 700, color: 'text.primary' }}>
            Log Audit & Riwayat Aktivitas Operasional
          </Typography>
          <Typography variant='body2' sx={{ color: 'text.secondary', mt: 0.5 }}>
            Rekaman keputusan review, triage insiden, dan konfirmasi pembayaran yang tersimpan.
            Aktivitas lama tanpa rekaman audit tidak ditampilkan.
          </Typography>
        </Box>
        <Box sx={{ display: 'flex', gap: 2 }}>
          <TextField
            select
            size='small'
            value={page.moduleFilter}
            onChange={event =>
              page.setModuleFilter(event.target.value as AuditModuleFilter)
            }
            sx={{ minWidth: 180 }}
          >
            {AUDIT_MODULE_FILTERS.map(option => (
              <MenuItem key={option.value} value={option.value}>
                {option.label}
              </MenuItem>
            ))}
          </TextField>
          <Button
            variant='contained'
            startIcon={<i className='ri-download-2-line' />}
            onClick={page.exportCsv}
            sx={{ bgcolor: '#176B4D', color: '#ffffff', fontWeight: 600 }}
          >
            Ekspor Audit (CSV)
          </Button>
        </Box>
      </Box>

      {/* Vertical activity timeline plus detailed audit table */}
      <Grid container spacing={5}>
        <Grid size={{ xs: 12, md: 5 }}>
          <ActivityTimeline events={page.filteredEvents} />
        </Grid>

        <Grid size={{ xs: 12, md: 7 }}>
          <AuditLogTable events={page.filteredEvents} loading={page.loading} />
        </Grid>
      </Grid>
    </Box>
  )
}

export default AuditLogPage
