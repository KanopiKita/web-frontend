'use client'

import Box from '@mui/material/Box'
import MenuItem from '@mui/material/MenuItem'
import TextField from '@mui/material/TextField'

import { Controller } from 'react-hook-form'

import FormDialog from '@/components/ui/FormDialog'
import { TASK_OPTIONS } from '../lib'
import type { CreateTemplateDialogProps } from '../types'

export default function CreateTemplateDialog({
  open,
  form,
  submitting,
  onClose,
  onSubmit
}: CreateTemplateDialogProps) {
  const { register, control, formState } = form

  return (
    <FormDialog
      open={open}
      title='Buat Versi Form Template Baru'
      onClose={onClose}
      onSubmit={onSubmit}
      submitting={submitting}
      submitLabel='Terbitkan Template'
      submittingLabel='Menerbitkan...'
      maxWidth='sm'
    >
      <Controller
        name='taskType'
        control={control}
        render={({ field }) => (
          <TextField {...field} select fullWidth label='Tipe Tugas Survei (Task Type)'>
            {TASK_OPTIONS.map(option => (
              <MenuItem key={option.value} value={option.value}>
                {option.label}
              </MenuItem>
            ))}
          </TextField>
        )}
      />
      <TextField
        fullWidth
        type='number'
        label='Nomor Versi Template'
        {...register('version', { valueAsNumber: true })}
        error={Boolean(formState.errors.version)}
        helperText={formState.errors.version?.message}
        required
      />
      <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 2 }}>
        <TextField
          fullWidth
          type='number'
          label='Minimal Foto Bukti'
          {...register('minPhotos', { valueAsNumber: true })}
          error={Boolean(formState.errors.minPhotos)}
          helperText={formState.errors.minPhotos?.message}
        />
        <TextField
          fullWidth
          type='number'
          label='Maksimal Foto Bukti'
          {...register('maxPhotos', { valueAsNumber: true })}
          error={Boolean(formState.errors.maxPhotos)}
          helperText={formState.errors.maxPhotos?.message}
        />
      </Box>
    </FormDialog>
  )
}
