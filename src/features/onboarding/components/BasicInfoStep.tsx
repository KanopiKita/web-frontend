'use client'

import { Controller as RhfController } from 'react-hook-form'

import MenuItem from '@mui/material/MenuItem'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'

import RegionFieldset from '@/features/regions/components/RegionFieldset'
import type { RegionValue } from '@/features/regions/types'

import type { BasicInfoStepProps } from '../types'

const ORGANIZATION_TYPES = [
  { value: 'COMMUNITY', label: 'Komunitas' },
  { value: 'NGO', label: 'NGO / Yayasan' },
  { value: 'GOVERNMENT', label: 'Pemerintah' },
  { value: 'CORPORATE', label: 'Perusahaan' }
]

const BasicInfoStep = ({ form, role, accountType, onAccountTypeChange }: BasicInfoStepProps) => {
  const {
    register,
    control,
    formState: { errors }
  } = form

  const regionValue: RegionValue = {
    provinceCode: form.watch('provinceCode'),
    provinceName: form.watch('provinceName'),
    regencyCode: form.watch('regencyCode'),
    regencyName: form.watch('regencyName'),
    districtCode: form.watch('districtCode'),
    districtName: form.watch('districtName')
  }

  const handleRegionChange = (value: RegionValue) => {
    form.setValue('provinceCode', value.provinceCode, { shouldDirty: true })
    form.setValue('provinceName', value.provinceName, { shouldDirty: true })
    form.setValue('regencyCode', value.regencyCode, { shouldDirty: true })
    form.setValue('regencyName', value.regencyName, { shouldDirty: true })
    form.setValue('districtCode', value.districtCode, { shouldDirty: true })
    form.setValue('districtName', value.districtName, { shouldDirty: true })
  }

  return (
    <div className='flex flex-col gap-4'>
      <div>
        <Typography variant='h6' sx={{ fontWeight: 700 }}>
          Informasi Dasar
        </Typography>
        <Typography variant='body2' sx={{ color: 'text.secondary', mt: 0.5 }}>
          Lengkapi data sesuai peran yang dipilih.
        </Typography>
      </div>

      {role === 'ADOPTER' && (
        <RhfController
          control={control}
          name='accountType'
          render={({ field }) => (
            <TextField
              select
              fullWidth
              label='Jenis Adopter'
              value={field.value}
              onChange={event => {
                field.onChange(event.target.value)
                onAccountTypeChange(event.target.value as 'INDIVIDUAL' | 'CORPORATE')
              }}
            >
              <MenuItem value='INDIVIDUAL'>Individu</MenuItem>
              <MenuItem value='CORPORATE'>Corporate / Perusahaan</MenuItem>
            </TextField>
          )}
        />
      )}

      <TextField
        fullWidth
        label={role === 'AREA_OWNER' ? 'Nama PIC' : 'Nama Lengkap'}
        error={Boolean(errors.fullName)}
        helperText={errors.fullName?.message}
        {...register('fullName')}
      />

      <TextField
        fullWidth
        label='Nomor Telepon / WhatsApp'
        placeholder='+6281234567890'
        error={Boolean(errors.phone)}
        helperText={errors.phone?.message}
        {...register('phone')}
      />

      <RegionFieldset
        value={regionValue}
        onChange={handleRegionChange}
        errors={{
          province: errors.provinceCode?.message,
          regency: errors.regencyCode?.message,
          district: errors.districtCode?.message
        }}
      />

      {role === 'ADOPTER' && accountType === 'CORPORATE' && (
        <TextField
          fullWidth
          label='Nama Perusahaan'
          error={Boolean(errors.companyName)}
          helperText={errors.companyName?.message}
          {...register('companyName')}
        />
      )}

      {(role === 'AREA_OWNER' || role === 'SURVEYOR') && (
        <TextField
          fullWidth
          label='Nama Organisasi Pengelola'
          error={Boolean(errors.organizationName)}
          helperText={errors.organizationName?.message}
          {...register('organizationName')}
        />
      )}

      {role === 'AREA_OWNER' && (
        <>
          <TextField
            select
            fullWidth
            label='Jenis Organisasi'
            error={Boolean(errors.organizationType)}
            helperText={errors.organizationType?.message}
            {...register('organizationType')}
          >
            {ORGANIZATION_TYPES.map(option => (
              <MenuItem key={option.value} value={option.value}>
                {option.label}
              </MenuItem>
            ))}
          </TextField>

          <TextField
            fullWidth
            label='Nama Kawasan'
            error={Boolean(errors.areaName)}
            helperText={errors.areaName?.message}
            {...register('areaName')}
          />

          <TextField
            fullWidth
            label='Lokasi / Deskripsi Kawasan'
            error={Boolean(errors.areaLocation)}
            helperText={errors.areaLocation?.message}
            {...register('areaLocation')}
          />
        </>
      )}

      {role === 'SURVEYOR' && (
        <TextField
          fullWidth
          multiline
          rows={3}
          label='Pengalaman / Keahlian'
          error={Boolean(errors.experience)}
          helperText={errors.experience?.message}
          {...register('experience')}
        />
      )}
    </div>
  )
}

export default BasicInfoStep
