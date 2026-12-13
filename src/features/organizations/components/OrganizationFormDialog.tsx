'use client'

import MenuItem from '@mui/material/MenuItem'
import TextField from '@mui/material/TextField'

import { Controller } from 'react-hook-form'

import FormDialog from '@/components/ui/FormDialog'

import { ORGANIZATION_TYPE_OPTIONS } from '../lib'
import type { OrganizationFormDialogProps } from '../types'

export default function OrganizationFormDialog({
  open,
  mode,
  form,
  isPending,
  onClose,
  onSubmit
}: OrganizationFormDialogProps) {
  const { register, control, formState } = form
  const { errors } = formState
  const isEdit = mode === 'edit'

  return (
    <FormDialog
      open={open}
      title={isEdit ? 'Edit Profil Organisasi Mitra' : 'Daftarkan Organisasi / Mitra Baru'}
      onClose={onClose}
      onSubmit={onSubmit}
      submitting={isPending}
      submitLabel={isEdit ? 'Perbarui Organisasi' : 'Simpan Organisasi'}
    >
      <TextField
        fullWidth
        required
        label={isEdit ? 'Nama Resmi Organisasi' : 'Nama Resmi Organisasi / Lembaga'}
        placeholder={isEdit ? undefined : 'Contoh: Lembaga Pengelola Hutan Desa Muara Gembong'}
        {...register('name')}
        error={Boolean(errors.name)}
        helperText={errors.name?.message}
      />

      <Controller
        name='type'
        control={control}
        render={({ field }) => (
          <TextField
            {...field}
            select
            fullWidth
            label='Kategori Organisasi'
            error={Boolean(errors.type)}
            helperText={errors.type?.message}
          >
            {ORGANIZATION_TYPE_OPTIONS.map(option => (
              <MenuItem key={option.value} value={option.value}>
                {option.label}
              </MenuItem>
            ))}
          </TextField>
        )}
      />

      <TextField
        fullWidth
        type='email'
        label='Email Kontak Resmi'
        placeholder={isEdit ? undefined : 'kontak@organisasi.or.id'}
        {...register('email')}
        error={Boolean(errors.email)}
        helperText={errors.email?.message}
      />

      <TextField
        fullWidth
        label='Nomor Telepon Sekretariat'
        placeholder={isEdit ? undefined : '+628123456789'}
        {...register('phone')}
        error={Boolean(errors.phone)}
        helperText={errors.phone?.message}
      />

      <TextField
        fullWidth
        label='Website Resmi (URL Lengkap)'
        placeholder={isEdit ? undefined : 'https://kanopikita.id'}
        {...register('website')}
        error={Boolean(errors.website)}
        helperText={errors.website?.message}
      />
    </FormDialog>
  )
}
