'use client'

import { useState } from 'react'

import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Card from '@mui/material/Card'
import Chip from '@mui/material/Chip'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogTitle from '@mui/material/DialogTitle'
import FormControlLabel from '@mui/material/FormControlLabel'
import Stack from '@mui/material/Stack'
import Switch from '@mui/material/Switch'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'

import { useMutation, useQueryClient } from '@tanstack/react-query'

import { useCan } from '@/features/access/hooks/useAccess'

import { areasApi } from '../api'
import { areaError } from '../errors'
import { areaKeys } from '../queryKeys'
import type { Area } from '../types'

const STATUS_META: Record<string, { label: string; color: 'default' | 'success' | 'warning' | 'info' }> = {
  UNAVAILABLE: { label: 'Nonaktif', color: 'default' },
  ELIGIBLE: { label: 'Tersedia', color: 'success' },
  RESERVED: { label: 'Dipesan', color: 'warning' },
  ADOPTED: { label: 'Terjual', color: 'info' }
}

function formatRupiah(value?: string | number | null) {
  if (value == null || Number(value) <= 0) return 'Belum diatur'
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0
  }).format(Number(value))
}

export default function AreaAdoptionPricing({ area }: { area: Area }) {
  const can = useCan()
  const canUpdate = can('areas.update')
  const queryClient = useQueryClient()
  const [open, setOpen] = useState(false)
  const [price, setPrice] = useState(area.adoptionPrice != null ? String(Number(area.adoptionPrice)) : '')
  const [sellable, setSellable] = useState(
    area.adoptionStatus === 'ELIGIBLE' || area.adoptionStatus === 'RESERVED' || area.adoptionStatus === 'ADOPTED'
  )
  const [error, setError] = useState<string | null>(null)

  const mutation = useMutation({
    mutationFn: () =>
      areasApi.updateAreaAdoption(area.id, {
        adoption_price: price.trim() === '' ? null : Number(price),
        is_sellable: sellable
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['areas'] })
      setOpen(false)
    },
    onError: err => setError(areaError(err))
  })

  const meta = STATUS_META[area.adoptionStatus || 'UNAVAILABLE'] || STATUS_META.UNAVAILABLE

  const openDialog = () => {
    setPrice(area.adoptionPrice != null ? String(Number(area.adoptionPrice)) : '')
    setSellable(area.adoptionStatus === 'ELIGIBLE' || area.adoptionStatus === 'RESERVED' || area.adoptionStatus === 'ADOPTED')
    setError(null)
    setOpen(true)
  }

  const submit = () => {
    setError(null)
    const parsed = price.trim() === '' ? null : Number(price)
    if (parsed !== null && (!Number.isFinite(parsed) || parsed < 0)) {
      setError('Harga adopsi harus berupa angka tidak negatif.')
      return
    }
    if (sellable && (!parsed || parsed <= 0)) {
      setError('Isi harga adopsi lebih dari 0 sebelum mengaktifkan area untuk dijual.')
      return
    }
    mutation.mutate()
  }

  return (
    <>
      <Card sx={{ p: 2.5, borderRadius: '14px', border: '1px solid #DFE7E0' }}>
        <Stack
          direction={{ xs: 'column', sm: 'row' }}
          justifyContent='space-between'
          alignItems={{ xs: 'flex-start', sm: 'center' }}
          gap={2}
        >
          <Box>
            <Typography variant='subtitle2' sx={{ fontWeight: 700 }}>
              Adopsi Seluruh Kawasan
            </Typography>
            <Stack direction='row' spacing={1} alignItems='center' sx={{ mt: 0.5 }} flexWrap='wrap' useFlexGap>
              <Typography variant='body2' color='text.secondary'>
                Harga area: {formatRupiah(area.adoptionPrice)}
              </Typography>
              <Chip label={meta.label} color={meta.color} size='small' sx={{ fontWeight: 600 }} />
            </Stack>
            <Typography variant='caption' color='text.secondary'>
              Pembelian area mencakup semua pohon layak di dalam kawasan (termasuk sub-area yang belum terjual),
              kecuali pohon yang sudah dimiliki atau berada di sub-area yang sudah terjual.
            </Typography>
          </Box>
          {canUpdate && (
            <Button variant='outlined' onClick={openDialog} sx={{ textTransform: 'none', flexShrink: 0 }}>
              Atur Harga Area
            </Button>
          )}
        </Stack>
      </Card>

      <Dialog open={open} onClose={() => setOpen(false)} maxWidth='xs' fullWidth>
        <DialogTitle sx={{ fontWeight: 700 }}>Atur Harga Adopsi Kawasan</DialogTitle>
        <DialogContent dividers sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          {error && <Alert severity='error'>{error}</Alert>}
          <TextField
            fullWidth
            type='number'
            label='Harga Adopsi Area (Rp)'
            placeholder='Contoh: 200000000'
            value={price}
            onChange={event => setPrice(event.target.value)}
          />
          <FormControlLabel
            control={<Switch checked={sellable} onChange={(_, checked) => setSellable(checked)} />}
            label='Tampilkan di katalog & tersedia untuk diadopsi'
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpen(false)} disabled={mutation.isPending} sx={{ textTransform: 'none' }}>
            Batal
          </Button>
          <Button
            variant='contained'
            onClick={submit}
            disabled={mutation.isPending}
            sx={{ bgcolor: '#176B4D', textTransform: 'none', fontWeight: 600 }}
          >
            {mutation.isPending ? 'Menyimpan...' : 'Simpan Harga'}
          </Button>
        </DialogActions>
      </Dialog>
    </>
  )
}
