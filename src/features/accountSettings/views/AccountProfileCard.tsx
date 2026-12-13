'use client'

import Avatar from '@mui/material/Avatar'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import CardHeader from '@mui/material/CardHeader'
import Chip from '@mui/material/Chip'
import Divider from '@mui/material/Divider'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'

import { getOrganizationLabel, getRoleLabel } from '../lib'
import type { AccountProfileCardProps } from '../types'

const AccountProfileCard = ({ profile, form, onSubmit, isSaving }: AccountProfileCardProps) => {
  const {
    register,
    formState: { errors }
  } = form

  const roleLabel = getRoleLabel(profile)
  const organizationLabel = getOrganizationLabel(profile)

  return (
    <Card sx={{ borderRadius: '16px', border: '1px solid #DFE7E0' }}>
      <CardHeader
        title={
          <Typography variant='h6' sx={{ fontWeight: 700 }}>
            Informasi Profil Pengguna Aktif
          </Typography>
        }
      />
      <CardContent>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 3, mb: 4 }}>
          <Avatar src='/images/avatars/1.png' sx={{ width: 68, height: 68, border: '3px solid #E7F3EC' }} />
          <Box>
            <Typography variant='h6' sx={{ fontWeight: 700, color: 'text.primary' }}>
              {profile.name}
            </Typography>
            <Typography variant='body2' sx={{ color: 'text.secondary', mb: 1 }}>
              {profile.email}
            </Typography>
            <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
              {roleLabel && (
                <Chip label={roleLabel} size='small' sx={{ bgcolor: '#E7F3EC', color: '#176B4D', fontWeight: 700 }} />
              )}
              {organizationLabel && (
                <Chip
                  label={organizationLabel}
                  size='small'
                  sx={{ bgcolor: '#F0F0F0', color: 'text.secondary', fontWeight: 600 }}
                />
              )}
            </Box>
          </Box>
        </Box>

        <Divider sx={{ mb: 4 }} />

        <form onSubmit={onSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <TextField
            fullWidth
            label='Nama Lengkap'
            required
            error={Boolean(errors.name)}
            helperText={errors.name?.message}
            {...register('name')}
          />
          <TextField fullWidth label='Alamat Email (Read-Only Identity)' value={profile.email} disabled />
          <TextField
            fullWidth
            label='Nomor Telepon / WhatsApp'
            error={Boolean(errors.phone)}
            helperText={errors.phone?.message}
            {...register('phone')}
          />
          <TextField
            fullWidth
            type='password'
            label='Perubahan Kata Sandi'
            helperText='Belum tersedia; menunggu endpoint keamanan khusus.'
            disabled
          />
          <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
            <Button
              type='submit'
              variant='contained'
              disabled={isSaving}
              sx={{ bgcolor: '#176B4D', color: '#ffffff', fontWeight: 600, px: 4 }}
            >
              {isSaving ? 'Menyimpan...' : 'Simpan Perubahan Profil'}
            </Button>
          </Box>
        </form>
      </CardContent>
    </Card>
  )
}

export default AccountProfileCard
