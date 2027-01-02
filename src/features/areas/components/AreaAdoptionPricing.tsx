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
import { formatHectares } from '../lib'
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
      <Card sx={{ p: 2.25, borderRadius: '14px', border: '1px solid #DFE7E0', boxShadow: 'none' }}>
        <Stack
          direction={{ xs: 'column', lg: 'row' }}
          justifyContent='space-between'
          alignItems={{ xs: 'stretch', lg: 'center' }}
          gap={2}
          flexWrap='wrap'
        >
          <Box
            sx={{
              flex: 1,
              minWidth: 0,
              display: 'grid',
              gridTemplateColumns: { xs: '1fr 1fr', sm: 'repeat(4, minmax(0, 1fr))' },
              gap: 2
            }}
          >
            <Box>
              <Typography variant='caption' color='text.secondary' sx={{ fontWeight: 600 }}>
                Harga Adopsi Area
              </Typography>
              <Typography variant='subtitle1' sx={{ fontWeight: 700, color: '#17251E' }}>
                {formatRupiah(area.adoptionPrice)}
              </Typography>
            </Box>
            <Box>
              <Typography variant='caption' color='text.secondary' sx={{ fontWeight: 600 }}>
                Status Adopsi
              </Typography>
              <Box sx={{ mt: 0.25 }}>
                <Chip label={meta.label} color={meta.color} size='small' sx={{ fontWeight: 600 }} />
              </Box>
            </Box>
            <Box>
              <Typography variant='caption' color='text.secondary' sx={{ fontWeight: 600 }}>
                Luas Kawasan
              </Typography>
              <Typography variant='subtitle2' sx={{ fontWeight: 700, mt: 0.25 }}>
                {formatHectares(area.hectares)}
              </Typography>
            </Box>
            <Box>
              <Typography variant='caption' color='text.secondary' sx={{ fontWeight: 600 }}>
                Jumlah Pohon
              </Typography>
              <Typography variant='subtitle2' sx={{ fontWeight: 700, mt: 0.25 }}>
                {area._count?.trees ?? 0} pohon
              </Typography>
            </Box>
          </Box>
          {canUpdate && (
            <Button
              variant='outlined'
              onClick={openDialog}
              sx={{ textTransform: 'none', flexShrink: 0, alignSelf: { xs: 'stretch', lg: 'center' } }}
            >
              Atur Harga Area
            </Button>
          )}
        </Stack>
        <Typography variant='caption' color='text.secondary' sx={{ display: 'block', mt: 1.5 }}>
          Cakupan: semua pohon layak di dalam kawasan dan sub-area yang belum terjual; pohon milik adopter lain atau di
          sub-area terjual otomatis dikecualikan.
        </Typography>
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
