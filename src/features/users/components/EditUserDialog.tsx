'use client'

import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'

import { FormDialog } from '@/components/ui'

import type { EditUserDialogProps } from '../types'

const EditUserDialog = ({ open, onClose, form, onSubmit, isPending }: EditUserDialogProps) => {
  const {
    register,
    formState: { errors }
  } = form

  return (
    <FormDialog
      open={open}
      title='Edit Profil Pengguna'
      onClose={onClose}
      onSubmit={onSubmit}
      submitting={isPending}
      submitLabel='Perbarui Akun'
    >
      <Typography variant='caption' sx={{ color: 'text.secondary' }}>
        Perbarui identitas staf. Perubahan kata sandi menunggu endpoint keamanan khusus.
      </Typography>

      <TextField
        fullWidth
        label='Nama Lengkap'
        error={Boolean(errors.name)}
        helperText={errors.name?.message}
        {...register('name')}
      />

      <TextField
        fullWidth
        label='Nomor Telepon / WhatsApp'
        placeholder='+6281234567890'
        error={Boolean(errors.phone)}
        helperText={errors.phone?.message}
        {...register('phone')}
      />

      <TextField
        fullWidth
        disabled
        type='password'
        label='Perubahan Password'
        helperText='Belum tersedia; menunggu endpoint keamanan khusus.'
        value=''
      />
    </FormDialog>
  )
}

export default EditUserDialog
