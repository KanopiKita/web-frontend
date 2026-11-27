'use client'

import TextField from '@mui/material/TextField'

import { FormDialog } from '@/components/ui'

import type { InviteUserDialogProps } from '../types'

const InviteUserDialog = ({ open, onClose, form, onSubmit, isPending }: InviteUserDialogProps) => {
  const {
    register,
    formState: { errors }
  } = form

  return (
    <FormDialog
      open={open}
      title='Undang Pengguna Baru ke Platform'
      onClose={onClose}
      onSubmit={onSubmit}
      submitting={isPending}
      submitLabel='Buat Akun Pengguna'
    >
      <TextField
        fullWidth
        label='Nama Lengkap'
        placeholder='Contoh: Rina Kusuma'
        error={Boolean(errors.name)}
        helperText={errors.name?.message}
        {...register('name')}
      />

      <TextField
        fullWidth
        type='email'
        label='Email Resmi'
        placeholder='rina@kanopikita.id'
        autoComplete='email'
        error={Boolean(errors.email)}
        helperText={errors.email?.message}
        {...register('email')}
      />

      <TextField
        fullWidth
        label='Nomor Telepon (Opsional)'
        placeholder='+628123456789'
        error={Boolean(errors.phone)}
        helperText={errors.phone?.message}
        {...register('phone')}
      />

      <TextField
        fullWidth
        type='password'
        label='Kata Sandi Awal'
        placeholder='Minimal 8 karakter'
        autoComplete='new-password'
        error={Boolean(errors.password)}
        helperText={errors.password?.message}
        {...register('password')}
      />
    </FormDialog>
  )
}

export default InviteUserDialog
