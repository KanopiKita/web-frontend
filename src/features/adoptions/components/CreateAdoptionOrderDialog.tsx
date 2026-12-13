'use client'

import Button from '@mui/material/Button'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogTitle from '@mui/material/DialogTitle'
import MenuItem from '@mui/material/MenuItem'
import TextField from '@mui/material/TextField'
import { Controller } from 'react-hook-form'

import type { CreateAdoptionOrderDialogProps } from '../types'

export default function CreateAdoptionOrderDialog({
  open,
  packages,
  trees,
  form,
  submitting,
  onClose,
  onSubmit
}: CreateAdoptionOrderDialogProps) {
  return (
    <Dialog open={open} onClose={onClose} maxWidth='sm' fullWidth>
      <form onSubmit={onSubmit}>
        <DialogTitle sx={{ fontWeight: 700 }}>Buat Order Adopsi Pohon Baru</DialogTitle>
        <DialogContent dividers sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
          <Controller
            name='treeId'
            control={form.control}
            render={({ field, fieldState }) => (
              <TextField
                {...field}
                select
                fullWidth
                label='Pilih Pohon Siap Adopsi (Status: ELIGIBLE)'
                error={Boolean(fieldState.error)}
                helperText={fieldState.error?.message}
                required
              >
                {trees.map(tree => (
                  <MenuItem key={tree.id} value={tree.id}>
                    {tree.treeCode} — {tree.species?.localName} ({tree.species?.scientificName})
                    {tree.adoption_price != null &&
                      ` · Rp ${Number(tree.adoption_price).toLocaleString('id-ID')}`}
                  </MenuItem>
                ))}
              </TextField>
            )}
          />

          <Controller
            name='packageId'
            control={form.control}
            render={({ field, fieldState }) => (
              <TextField
                {...field}
                select
                fullWidth
                label='Pilih Paket Adopsi'
                helperText={
                  fieldState.error?.message ??
                  'Jika pohon memiliki harga adopsi sendiri, harga pohon menggantikan harga paket. Nominal final tersimpan pada order.'
                }
                error={Boolean(fieldState.error)}
                required
              >
                {packages.map(pkg => (
                  <MenuItem key={pkg.id} value={pkg.id}>
                    {pkg.name} — Rp {Number(pkg.amount).toLocaleString('id-ID')}
                  </MenuItem>
                ))}
              </TextField>
            )}
          />
        </DialogContent>
        <DialogActions>
          <Button type='button' onClick={onClose} sx={{ color: 'text.secondary' }}>
            Batal
          </Button>
          <Button
            type='submit'
            variant='contained'
            disabled={submitting || trees.length === 0}
            sx={{ bgcolor: '#176B4D', color: '#ffffff', fontWeight: 600 }}
          >
            {submitting ? 'Memproses...' : 'Buat Order & Reservasi Pohon'}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  )
}
