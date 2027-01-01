'use client'

import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import FormControlLabel from '@mui/material/FormControlLabel'
import MenuItem from '@mui/material/MenuItem'
import Stack from '@mui/material/Stack'
import Switch from '@mui/material/Switch'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'

import { Controller } from 'react-hook-form'

import FormDialog from '@/components/ui/FormDialog'
import { IUCN_BADGE } from '../lib'
import type { SpeciesFormDialogProps } from '../types'

export default function SpeciesFormDialog({
  open,
  mode,
  editing,
  form,
  imagePreview,
  isPending,
  error,
  onClose,
  onSubmit,
  onChooseImage,
  onRemoveImage
}: SpeciesFormDialogProps) {
  const { register, control, formState } = form

  return (
    <FormDialog
      open={open}
      title={mode === 'edit' ? 'Edit Master Spesies Pohon' : 'Tambah Master Spesies Pohon Baru'}
      onClose={onClose}
      onSubmit={onSubmit}
      submitting={isPending}
      submitLabel={mode === 'edit' ? 'Simpan Perubahan' : 'Simpan Spesies'}
      maxWidth='sm'
    >
      {error && (
        <Typography variant='body2' color='error'>
          {error}
        </Typography>
      )}
      <TextField
        fullWidth
        label='Nama Lokal Pohon'
        placeholder='Contoh: Bruguiera / Tanjang Merah'
        {...register('localName')}
        error={Boolean(formState.errors.localName)}
        helperText={formState.errors.localName?.message}
        required
      />
      <TextField
        fullWidth
        label='Nama Ilmiah / Latin (Unik)'
        placeholder='Contoh: Bruguiera gymnorhiza'
        {...register('scientificName')}
        disabled={mode === 'edit'}
        error={Boolean(formState.errors.scientificName)}
        helperText={
          mode === 'edit'
            ? 'Nama ilmiah terkunci untuk menjaga konsistensi taksonomi. Nonaktifkan spesies lalu buat baru bila nama taksonomi berubah.'
            : formState.errors.scientificName?.message
        }
        required
      />
      {mode === 'edit' && editing && (
        <Typography variant='caption' color='text.secondary'>
          Referensi terpakai: {editing._count?.trees ?? 0} pohon •{' '}
          {editing._count?.treeTemplates ?? 0} template pohon
        </Typography>
      )}
      <TextField
        fullWidth
        label='Famili Botani'
        placeholder='Contoh: Rhizophoraceae'
        {...register('family')}
        error={Boolean(formState.errors.family)}
        helperText={formState.errors.family?.message}
      />
      <Controller
        name='iucnStatus'
        control={control}
        render={({ field }) => (
          <TextField {...field} select fullWidth label='Status Konservasi IUCN Red List'>
            {Object.entries(IUCN_BADGE).map(([code, badge]) => (
              <MenuItem key={code} value={code}>
                {badge.label}
              </MenuItem>
            ))}
          </TextField>
        )}
      />
      <Box sx={{ p: 2, border: '1px dashed', borderColor: 'divider', borderRadius: 1.5 }}>
        <Typography variant='subtitle2'>Gambar Spesies (opsional)</Typography>
        <Typography variant='caption' color='text.secondary' display='block' sx={{ mb: 1 }}>
          JPG / PNG maksimal 5 MB. Gambar ini menjadi fallback foto pohon.
        </Typography>
        {imagePreview && (
          <Box
            component='img'
            src={imagePreview}
            alt='Preview gambar spesies'
            sx={{ width: '100%', maxWidth: 280, height: 160, objectFit: 'cover', borderRadius: 1, mb: 1 }}
          />
        )}
        <Stack direction='row' spacing={1}>
          <Button component='label' size='small' variant='outlined' disabled={isPending}>
            Pilih Gambar
            <input
              hidden
              type='file'
              accept='.jpg,.jpeg,.png'
              onChange={event => {
                onChooseImage(event.target.files?.[0])
                event.target.value = ''
              }}
            />
          </Button>
          {imagePreview && (
            <Button size='small' color='error' disabled={isPending} onClick={onRemoveImage}>
              Hapus Gambar
            </Button>
          )}
        </Stack>
      </Box>
      <Controller
        name='native'
        control={control}
        render={({ field }) => (
          <FormControlLabel
            control={<Switch checked={field.value} onChange={(_, checked) => field.onChange(checked)} color='success' />}
            label='Spesies Asli / Endemik Indonesia (Native Species)'
          />
        )}
      />
    </FormDialog>
  )
}
