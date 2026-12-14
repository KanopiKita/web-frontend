'use client'

import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Divider from '@mui/material/Divider'
import FormControlLabel from '@mui/material/FormControlLabel'
import IconButton from '@mui/material/IconButton'
import Stack from '@mui/material/Stack'
import Switch from '@mui/material/Switch'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'

import { Controller } from 'react-hook-form'

import FormDialog from '@/components/ui/FormDialog'
import type { PackageFormDialogProps } from '../types'

export default function PackageFormDialog({
  open,
  mode,
  form,
  benefits,
  submitting,
  error,
  onClose,
  onSubmit
}: PackageFormDialogProps) {
  const { register, control, formState } = form

  return (
    <FormDialog
      open={open}
      title={mode === 'edit' ? 'Edit Paket Adopsi' : 'Buat Paket Adopsi'}
      onClose={onClose}
      onSubmit={onSubmit}
      submitting={submitting}
      submitLabel={mode === 'edit' ? 'Simpan Perubahan' : 'Simpan Paket'}
      maxWidth='md'
    >
      {error && (
        <Typography variant='body2' color='error'>
          {error}
        </Typography>
      )}

      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 2 }}>
        <TextField
          label='Nama Paket'
          required
          {...register('name')}
          error={Boolean(formState.errors.name)}
          helperText={formState.errors.name?.message}
          fullWidth
        />
        <TextField
          label='Harga (Rp)'
          type='number'
          required
          {...register('amount')}
          error={Boolean(formState.errors.amount)}
          helperText={formState.errors.amount?.message ?? 'Harga per 1 pohon.'}
          fullWidth
        />
        <TextField
          label='Minimal Nama Sertifikat'
          type='number'
          {...register('minNames')}
          error={Boolean(formState.errors.minNames)}
          helperText={formState.errors.minNames?.message}
          fullWidth
        />
        <TextField
          label='Maksimal Nama Sertifikat'
          type='number'
          {...register('maxNames')}
          error={Boolean(formState.errors.maxNames)}
          helperText={formState.errors.maxNames?.message}
          fullWidth
        />
        <Box sx={{ gridColumn: { sm: '1 / -1' } }}>
          <TextField
            label='Deskripsi'
            {...register('description')}
            error={Boolean(formState.errors.description)}
            helperText={formState.errors.description?.message ?? 'Ringkasan singkat paket.'}
            fullWidth
            multiline
            minRows={2}
          />
        </Box>
      </Box>

      <Divider />

      <Box>
        <Stack direction='row' justifyContent='space-between' alignItems='center' sx={{ mb: 1 }}>
          <Typography variant='subtitle2' sx={{ fontWeight: 700 }}>
            Benefit Paket
          </Typography>
          <Button size='small' startIcon={<i className='ri-add-line' />} onClick={() => benefits.append({ value: '' })}>
            Tambah Benefit
          </Button>
        </Stack>
        <Stack spacing={1}>
          {benefits.fields.map((field, index) => (
            <Stack key={field.id} direction='row' spacing={1} alignItems='flex-start'>
              <TextField
                label={`Benefit ${index + 1}`}
                placeholder='Contoh: Sertifikat digital 1 nama'
                {...register(`benefits.${index}.value`)}
                error={Boolean(formState.errors.benefits?.[index]?.value)}
                helperText={formState.errors.benefits?.[index]?.value?.message}
                fullWidth
              />
              <IconButton
                color='error'
                onClick={() => benefits.remove(index)}
                aria-label={`Hapus benefit ${index + 1}`}
              >
                <i className='ri-delete-bin-line' />
              </IconButton>
            </Stack>
          ))}
          {!benefits.fields.length && (
            <Typography variant='body2' color='text.secondary'>
              Belum ada benefit. Tambahkan benefit agar adopter tahu yang didapat.
            </Typography>
          )}
        </Stack>
      </Box>

      <Controller
        name='active'
        control={control}
        render={({ field }) => (
          <FormControlLabel
            control={<Switch checked={field.value} onChange={(_, checked) => field.onChange(checked)} color='success' />}
            label='Aktif dan tersedia untuk checkout'
          />
        )}
      />
    </FormDialog>
  )
}
