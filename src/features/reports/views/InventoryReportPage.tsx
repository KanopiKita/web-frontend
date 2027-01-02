'use client'

import { zodResolver } from '@hookform/resolvers/zod'
import { Controller, useForm } from 'react-hook-form'

import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import LinearProgress from '@mui/material/LinearProgress'
import MenuItem from '@mui/material/MenuItem'
import Stack from '@mui/material/Stack'
import Table from '@mui/material/Table'
import TableBody from '@mui/material/TableBody'
import TableCell from '@mui/material/TableCell'
import TableContainer from '@mui/material/TableContainer'
import TableHead from '@mui/material/TableHead'
import TableRow from '@mui/material/TableRow'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'

import { downloadCsv } from '@/utils/csv'

import { useInventoryReport } from '../hooks/useInventoryReport'
import { INITIAL_INVENTORY_FILTERS, INVENTORY_COLUMNS, INVENTORY_TOTALS } from '../lib'
import { inventoryFiltersSchema } from '../schemas'
import type { InventoryFilters } from '../types'

const formatNumber = new Intl.NumberFormat('id-ID', { maximumFractionDigits: 2 })
const csvNumber = new Intl.NumberFormat('en-US', { maximumFractionDigits: 2, useGrouping: false })

export default function InventoryReportPage() {
  const { areas, inventory, applyFilters } = useInventoryReport()
  const { control, handleSubmit, reset } = useForm<InventoryFilters>({
    resolver: zodResolver(inventoryFiltersSchema),
    defaultValues: INITIAL_INVENTORY_FILTERS
  })
  const rows = inventory.data ?? []

  return (
    <Stack spacing={4}>
      <Typography variant='h4'>Laporan Inventaris</Typography>
      <Card>
        <CardContent>
          <Stack component='form' onSubmit={handleSubmit(applyFilters)} spacing={2}>
            <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'flex-start', gap: 2 }}>
              <Controller
                control={control}
                name='area_id'
                render={({ field: { ref, ...field } }) => (
                  <TextField {...field} inputRef={ref} select label='Kawasan' size='small' sx={{ minWidth: 220 }}
                    disabled={areas.isPending || areas.isError}>
                    <MenuItem value=''>Semua kawasan</MenuItem>
                    {areas.data?.map(area => <MenuItem value={area.id} key={area.id}>{area.name}</MenuItem>)}
                  </TextField>
                )}
              />
              {(['start_date', 'end_date'] as const).map(name => (
                <Controller
                  key={name}
                  control={control}
                  name={name}
                  render={({ field: { ref, ...field }, fieldState: { error } }) => (
                    <TextField {...field} inputRef={ref} type='date' size='small'
                      label={name === 'start_date' ? 'Tanggal awal' : 'Tanggal akhir'}
                      error={Boolean(error)} helperText={error?.message} slotProps={{ inputLabel: { shrink: true } }} />
                  )}
                />
              ))}
              <Button type='submit' variant='contained'>Terapkan</Button>
              <Button onClick={() => {
                reset(INITIAL_INVENTORY_FILTERS)
                applyFilters(INITIAL_INVENTORY_FILTERS)
              }}>Reset</Button>
              <Button disabled={!rows.length} onClick={() => downloadCsv(
                'laporan-inventaris.csv',
                rows,
                INVENTORY_COLUMNS.map(column => ({
                  header: column.label,
                  value: row => {
                    const value = row[column.key]

                    if (typeof value === 'number') return csvNumber.format(value)

                    return typeof value === 'string' && /^\s*[=+@-]/.test(value) ? `'${value}` : value
                  }
                }))
              )}>Ekspor CSV</Button>
            </Box>
            <Typography variant='body2' color='text.secondary'>
              Periode menggunakan WIB. Total pohon dan luas adalah inventaris saat ini.
            </Typography>
          </Stack>
        </CardContent>
      </Card>
      {areas.isError && <Alert severity='error'>Daftar kawasan gagal dimuat.</Alert>}
      {inventory.isError && <Alert severity='error'>{inventory.error.message}</Alert>}
      {inventory.isPending && <LinearProgress aria-label='Memuat laporan inventaris' />}
      {inventory.isSuccess && rows.length === 0 && <Alert severity='info'>Tidak ada kawasan untuk ditampilkan.</Alert>}
      {rows.length > 0 && (
        <>
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2 }}>
            {INVENTORY_COLUMNS.filter(column => INVENTORY_TOTALS.some(key => key === column.key)).map(({ key, label }) => (
              <Card key={key} sx={{ flex: '1 1 135px' }}>
                <CardContent>
                  <Typography variant='body2' color='text.secondary'>{label}</Typography>
                  <Typography variant='h5'>{formatNumber.format(rows.reduce((sum, row) => sum + Number(row[key]), 0))}</Typography>
                </CardContent>
              </Card>
            ))}
          </Box>
          <TableContainer component={Card}>
            <Table size='small' aria-label='Rekap inventaris per kawasan'>
              <TableHead>
                <TableRow>{INVENTORY_COLUMNS.map(({ key, label }) => (
                  <TableCell key={key} align={key === 'area_name' ? 'left' : 'right'}>{label}</TableCell>
                ))}</TableRow>
              </TableHead>
              <TableBody>
                {rows.map(row => (
                  <TableRow key={row.area_id}>{INVENTORY_COLUMNS.map(({ key }) => {
                    const value = row[key]

                    return <TableCell key={key} align={key === 'area_name' ? 'left' : 'right'}>
                      {typeof value === 'number' ? formatNumber.format(value) : value ?? '—'}
                    </TableCell>
                  })}</TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </>
      )}
    </Stack>
  )
}
