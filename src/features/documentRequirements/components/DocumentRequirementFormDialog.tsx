'use client'

import Box from '@mui/material/Box'
import Checkbox from '@mui/material/Checkbox'
import FormControlLabel from '@mui/material/FormControlLabel'
import FormGroup from '@mui/material/FormGroup'
import MenuItem from '@mui/material/MenuItem'
import Stack from '@mui/material/Stack'
import Switch from '@mui/material/Switch'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'

import { Controller } from 'react-hook-form'

import FormDialog from '@/components/ui/FormDialog'
import { DOCUMENT_TYPE_CODES, DOCUMENT_TYPES } from '@/libs/documents'

import { REQUIREMENT_ACCOUNT_TYPE_OPTIONS, REQUIREMENT_ROLE_OPTIONS } from '../lib'
import type { DocumentRequirementFormDialogProps } from '../types'

export default function DocumentRequirementFormDialog({
  open,
  editing,
  form,
  isPending,
  onClose,
  onSubmit
}: DocumentRequirementFormDialogProps) {
  const { register, control, formState } = form
  const { errors } = formState

  return (
    <FormDialog
      open={open}
      title={editing ? 'Edit Persyaratan Dokumen' : 'Tambah Persyaratan Dokumen'}
      onClose={onClose}
      onSubmit={onSubmit}
      submitting={isPending}
      submitLabel={editing ? 'Simpan Perubahan' : 'Simpan Persyaratan'}
      maxWidth='md'
    >
      <TextField
        fullWidth
        label='Nama Persyaratan'
        placeholder='Contoh: Surat Kepemilikan Lahan'
        {...register('name')}
        error={Boolean(errors.name)}
        helperText={errors.name?.message}
        required
      />

      <TextField
        fullWidth
        multiline
        minRows={2}
        label='Deskripsi / Petunjuk Pengunggahan'
        placeholder='Jelaskan dokumen yang perlu diunggah pemohon.'
        {...register('description')}
        error={Boolean(errors.description)}
        helperText={errors.description?.message}
      />

      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' },
          gap: 2,
          alignItems: 'start'
        }}
      >
        <Controller
          name='roleCode'
          control={control}
          render={({ field }) => (
            <TextField {...field} select fullWidth label='Role Pemohon'>
              {REQUIREMENT_ROLE_OPTIONS.map(option => (
                <MenuItem key={option.value} value={option.value}>
                  {option.label}
                </MenuItem>
              ))}
            </TextField>
          )}
        />
        <Controller
          name='accountType'
          control={control}
          render={({ field }) => (
            <TextField {...field} select fullWidth label='Tipe Akun'>
              {REQUIREMENT_ACCOUNT_TYPE_OPTIONS.map(option => (
                <MenuItem key={option.value} value={option.value}>
                  {option.label}
                </MenuItem>
              ))}
            </TextField>
          )}
        />
      </Box>

      <Box>
        <Typography variant='body2' sx={{ fontWeight: 600, mb: 0.5 }}>
          Tipe File yang Diizinkan
        </Typography>
        <Controller
          name='allowedTypes'
          control={control}
          render={({ field }) => (
            <FormGroup row>
              {DOCUMENT_TYPE_CODES.map(type => (
                <FormControlLabel
                  key={type}
                  sx={{ minWidth: 92 }}
                  control={
                    <Checkbox
                      size='small'
                      checked={(field.value || []).includes(type)}
                      onChange={(_, checked) => {
                        const current = field.value || []

                        field.onChange(
                          checked
                            ? [...current, type]
                            : current.filter(item => item !== type)
                        )
                      }}
                    />
                  }
                  label={DOCUMENT_TYPES[type].label}
                />
              ))}
            </FormGroup>
          )}
        />
        {errors.allowedTypes?.message && (
          <Typography variant='caption' color='error'>
            {errors.allowedTypes.message}
          </Typography>
        )}
      </Box>

      <TextField
        fullWidth
        type='number'
        label='Ukuran Maksimal (MB)'
        {...register('maxSizeMb', { valueAsNumber: true })}
        error={Boolean(errors.maxSizeMb)}
        helperText={errors.maxSizeMb?.message || 'Minimal 1 MB, maksimal 10 MB.'}
        sx={{ maxWidth: { sm: 280 } }}
        required
      />

      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
        <Controller
          name='isRequired'
          control={control}
          render={({ field }) => (
            <FormControlLabel
              control={
                <Switch
                  size='small'
                  checked={Boolean(field.value)}
                  onChange={(_, checked) => field.onChange(checked)}
                />
              }
              label='Wajib diisi pemohon'
            />
          )}
        />
        <Controller
          name='isActive'
          control={control}
          render={({ field }) => (
            <FormControlLabel
              control={
                <Switch
                  size='small'
                  checked={Boolean(field.value)}
                  onChange={(_, checked) => field.onChange(checked)}
                />
              }
              label='Aktif ditampilkan saat onboarding'
            />
          )}
        />
      </Stack>
    </FormDialog>
  )
}
