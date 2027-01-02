'use client'

import { zodResolver } from '@hookform/resolvers/zod'
import { Controller, useForm } from 'react-hook-form'

import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Grid from '@mui/material/Grid'
import MenuItem from '@mui/material/MenuItem'
import TextField from '@mui/material/TextField'
import TablePagination from '@mui/material/TablePagination'
import Typography from '@mui/material/Typography'

import ActivityTimeline from '../components/ActivityTimeline'
import AuditLogTable from '../components/AuditLogTable'
import { useAuditLogPage } from '../hooks/useAuditLogPage'
import { AUDIT_MODULE_FILTERS, DEFAULT_AUDIT_FILTERS } from '../lib'
import { auditFilterSchema } from '../schemas'
import type { AuditFilters } from '../types'

const AuditLogPage = () => {
  const page = useAuditLogPage()
  const { control, handleSubmit, reset } = useForm<AuditFilters>({
    defaultValues: DEFAULT_AUDIT_FILTERS,
    resolver: zodResolver(auditFilterSchema)
  })

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 5, maxWidth: '100%' }}>
      {page.error && <Alert severity='error'>{page.error}</Alert>}
      {page.exportError && <Alert severity='error'>{page.exportError}</Alert>}
      {!page.loading && !page.error && page.total === 0 && (
        <Alert severity='info'>Tidak ada rekaman audit yang cocok.</Alert>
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
        <Button
          variant='contained'
          startIcon={<i className='ri-download-2-line' />}
          onClick={page.exportCsv}
          disabled={page.total === 0 || page.exporting}
          sx={{ bgcolor: '#176B4D', color: '#ffffff', fontWeight: 600 }}
        >
          {page.exporting ? 'Menyiapkan CSV…' : 'Ekspor semua hasil (CSV)'}
        </Button>
      </Box>

      <Box
        component='form'
        onSubmit={handleSubmit(page.applyFilters)}
        sx={{ display: 'flex', alignItems: 'flex-start', flexWrap: 'wrap', gap: 2 }}
      >
        <Controller
          control={control}
          name='module'
          render={({ field: { ref, ...field } }) => (
            <TextField {...field} inputRef={ref} select size='small' label='Modul' sx={{ minWidth: 180 }}>
              {AUDIT_MODULE_FILTERS.map(option => (
                <MenuItem key={option.value} value={option.value}>{option.label}</MenuItem>
              ))}
            </TextField>
          )}
        />
        {([
          { name: 'from', label: 'Tanggal awal', type: 'date' },
          { name: 'to', label: 'Tanggal akhir', type: 'date' },
          { name: 'actor', label: 'Nama atau email pelaku', type: 'text' },
          { name: 'q', label: 'Aksi atau target', type: 'text' }
        ] as const).map(({ name, label, type }) => (
          <Controller
            key={name}
            control={control}
            name={name}
            render={({ field: { ref, ...field }, fieldState: { error } }) => (
              <TextField
                {...field}
                inputRef={ref}
                type={type}
                label={label}
                size='small'
                error={Boolean(error)}
                helperText={error?.message}
                slotProps={{ inputLabel: { shrink: type === 'date' ? true : undefined } }}
              />
            )}
          />
        ))}
        <Button type='submit' variant='outlined'>Terapkan</Button>
        <Button onClick={() => {
          reset(DEFAULT_AUDIT_FILTERS)
          page.applyFilters(DEFAULT_AUDIT_FILTERS)
        }}>Reset</Button>
      </Box>

      {/* Vertical activity timeline plus detailed audit table */}
      <Grid container spacing={5}>
        <Grid size={{ xs: 12, md: 5 }}>
          <ActivityTimeline events={page.events} />
        </Grid>

        <Grid size={{ xs: 12, md: 7 }}>
          <AuditLogTable events={page.events} loading={page.loading} />
          {!page.loading && !page.error && page.total > 0 && (
            <TablePagination
              component='div'
              count={page.total}
              page={Math.min(page.page, Math.max(0, Math.ceil(page.total / page.rowsPerPage) - 1))}
              rowsPerPage={page.rowsPerPage}
              rowsPerPageOptions={[25, 50, 100]}
              onPageChange={(_, index) => page.setPage(index)}
              onRowsPerPageChange={event => page.setRowsPerPage(Number(event.target.value))}
              labelRowsPerPage='Baris per halaman'
              labelDisplayedRows={({ from, to, count }) => `${from}–${to} dari ${count}`}
            />
          )}
        </Grid>
      </Grid>
    </Box>
  )
}

export default AuditLogPage
