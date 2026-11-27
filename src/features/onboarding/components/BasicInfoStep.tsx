'use client'

import { Controller as RhfController } from 'react-hook-form'

import Alert from '@mui/material/Alert'
import MenuItem from '@mui/material/MenuItem'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'

import RegionFieldset from '@/features/regions/components/RegionFieldset'
import type { RegionValue } from '@/features/regions/types'

import {
  ADOPTER_KIND_OPTIONS,
  AREA_CATEGORY_OPTIONS,
  getAreaSubcategories,
  getAreaTypes,
  SURVEYOR_ACTIVITY_OPTIONS
} from '../lib'
import type { AdopterKind, AreaCategory, BasicInfoStepProps } from '../types'

const ORGANIZATION_TYPES = [
  { value: 'COMMUNITY', label: 'Komunitas' },
  { value: 'NGO', label: 'NGO / Yayasan' },
  { value: 'GOVERNMENT', label: 'Pemerintah' },
  { value: 'CORPORATE', label: 'Perusahaan' }
]

const BasicInfoStep = ({
  form,
  role,
  adopterKind,
  accountType,
  onAdopterKindChange
}: BasicInfoStepProps) => {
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

  const areaCategory = form.watch('areaCategory')
  const areaSubcategory = form.watch('areaSubcategory')
  const areaSubcategories = getAreaSubcategories(areaCategory)
  const areaTypes = getAreaTypes(areaCategory, areaSubcategory)

  const handleRegionChange = (value: RegionValue) => {
    form.setValue('provinceCode', value.provinceCode, { shouldDirty: true })
    form.setValue('provinceName', value.provinceName, { shouldDirty: true })
    form.setValue('regencyCode', value.regencyCode, { shouldDirty: true })
    form.setValue('regencyName', value.regencyName, { shouldDirty: true })
    form.setValue('districtCode', value.districtCode, { shouldDirty: true })
    form.setValue('districtName', value.districtName, { shouldDirty: true })
  }

  const handleAreaCategoryChange = (value: AreaCategory) => {
    form.setValue('areaCategory', value, { shouldDirty: true })
    form.setValue('areaSubcategory', '', { shouldDirty: true })
    form.setValue('areaType', '', { shouldDirty: true })
    form.clearErrors(['areaCategory', 'areaSubcategory', 'areaType'])
  }

  const handleAreaSubcategoryChange = (value: string) => {
    const types = getAreaTypes(areaCategory, value)

    form.setValue('areaSubcategory', value, { shouldDirty: true })
    form.setValue('areaType', types.length === 1 ? types[0].code : '', { shouldDirty: true })
    form.clearErrors(['areaSubcategory', 'areaType'])
  }

  const handleAreaTypeChange = (value: string) => {
    form.setValue('areaType', value, { shouldDirty: true })
    form.clearErrors('areaType')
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
        <>
          <TextField
            select
            fullWidth
            label='Jenis Adopter'
            value={adopterKind}
            onChange={event => onAdopterKindChange(event.target.value as AdopterKind)}
          >
            {ADOPTER_KIND_OPTIONS.map(option => (
              <MenuItem key={option.value} value={option.value}>
                {option.label}
              </MenuItem>
            ))}
          </TextField>

          {adopterKind === 'SPONSOR' && (
            <Alert severity='info'>
              Sponsor memakai akun corporate dan akan ditampilkan terpisah pada daftar sponsor
              setelah disetujui.
            </Alert>
          )}
        </>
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
        <>
          <TextField
            fullWidth
            label={adopterKind === 'SPONSOR' ? 'Nama Perusahaan/Lembaga' : 'Nama Perusahaan'}
            error={Boolean(errors.companyName)}
            helperText={errors.companyName?.message}
            {...register('companyName')}
          />

          <TextField
            fullWidth
            multiline
            rows={2}
            label='Alasan Ketertarikan'
            error={Boolean(errors.interestReason)}
            helperText={errors.interestReason?.message}
            {...register('interestReason')}
          />

          <TextField
            fullWidth
            multiline
            rows={2}
            label='Skema Kerja Sama yang Diharapkan'
            error={Boolean(errors.cooperationScheme)}
            helperText={errors.cooperationScheme?.message}
            {...register('cooperationScheme')}
          />
        </>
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

          <TextField
            select
            fullWidth
            label='Kategori Area'
            value={areaCategory}
            error={Boolean(errors.areaCategory)}
            helperText={errors.areaCategory?.message}
            onChange={event => handleAreaCategoryChange(event.target.value as AreaCategory)}
          >
            {AREA_CATEGORY_OPTIONS.map(option => (
              <MenuItem key={option.value} value={option.value}>
                {option.label}
              </MenuItem>
            ))}
          </TextField>

          <TextField
            select
            fullWidth
            label='Sub-kategori Area'
            value={areaSubcategory}
            disabled={!areaCategory}
            error={Boolean(errors.areaSubcategory)}
            helperText={errors.areaSubcategory?.message}
            onChange={event => handleAreaSubcategoryChange(event.target.value)}
          >
            {areaSubcategories.map(option => (
              <MenuItem key={option.code} value={option.code}>
                {option.label}
              </MenuItem>
            ))}
          </TextField>

          <TextField
            select
            fullWidth
            label='Jenis Area'
            value={form.watch('areaType')}
            disabled={!areaSubcategory}
            error={Boolean(errors.areaType)}
            helperText={errors.areaType?.message}
            onChange={event => handleAreaTypeChange(event.target.value)}
          >
            {areaTypes.map(option => (
              <MenuItem key={option.code} value={option.code}>
                {option.label}
              </MenuItem>
            ))}
          </TextField>
        </>
      )}

      {role === 'SURVEYOR' && (
        <>
          <RhfController
            control={control}
            name='surveyorActivityType'
            render={({ field }) => (
              <TextField
                select
                fullWidth
                label='Jenis Aktivitas'
                value={field.value}
                onChange={field.onChange}
                error={Boolean(errors.surveyorActivityType)}
                helperText={errors.surveyorActivityType?.message}
              >
                {SURVEYOR_ACTIVITY_OPTIONS.map(option => (
                  <MenuItem key={option.value} value={option.value}>
                    {option.label}
                  </MenuItem>
                ))}
              </TextField>
            )}
          />

          <TextField
            fullWidth
            multiline
            rows={3}
            label='Pengalaman / Keahlian'
            error={Boolean(errors.experience)}
            helperText={errors.experience?.message}
            {...register('experience')}
          />
        </>
      )}
    </div>
  )
}

export default BasicInfoStep
