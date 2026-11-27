'use client'

import Autocomplete from '@mui/material/Autocomplete'
import TextField from '@mui/material/TextField'

import { useDistricts, useProvinces, useRegencies } from '../hooks/useRegions'
import type { RegionFieldsetProps, RegionOption } from '../types'

const RegionFieldset = ({ value, errors, onChange }: RegionFieldsetProps) => {
  const provinces = useProvinces()
  const regencies = useRegencies(value.provinceCode)
  const districts = useDistricts(value.regencyCode)

  const province = provinces.data?.find(option => option.code === value.provinceCode) || null
  const regency = regencies.data?.find(option => option.code === value.regencyCode) || null
  const district = districts.data?.find(option => option.code === value.districtCode) || null

  const handleProvince = (_event: unknown, option: RegionOption | null) => {
    onChange({
      provinceCode: option?.code || '',
      provinceName: option?.name || '',
      regencyCode: '',
      regencyName: '',
      districtCode: '',
      districtName: ''
    })
  }

  const handleRegency = (_event: unknown, option: RegionOption | null) => {
    onChange({
      ...value,
      regencyCode: option?.code || '',
      regencyName: option?.name || '',
      districtCode: '',
      districtName: ''
    })
  }

  const handleDistrict = (_event: unknown, option: RegionOption | null) => {
    onChange({
      ...value,
      districtCode: option?.code || '',
      districtName: option?.name || ''
    })
  }

  return (
    <div className='grid gap-3 md:grid-cols-3'>
      <Autocomplete
        options={provinces.data || []}
        value={province}
        loading={provinces.isLoading}
        onChange={handleProvince}
        getOptionLabel={option => option.name}
        isOptionEqualToValue={(option, selected) => option.code === selected.code}
        renderInput={params => (
          <TextField
            {...params}
            label='Provinsi'
            error={Boolean(errors?.province)}
            helperText={errors?.province}
          />
        )}
      />

      <Autocomplete
        options={regencies.data || []}
        value={regency}
        loading={regencies.isLoading}
        disabled={!value.provinceCode}
        onChange={handleRegency}
        getOptionLabel={option => option.name}
        isOptionEqualToValue={(option, selected) => option.code === selected.code}
        noOptionsText='Pilih provinsi terlebih dahulu'
        renderInput={params => (
          <TextField
            {...params}
            label='Kabupaten/Kota'
            error={Boolean(errors?.regency)}
            helperText={errors?.regency}
          />
        )}
      />

      <Autocomplete
        options={districts.data || []}
        value={district}
        loading={districts.isLoading}
        disabled={!value.regencyCode}
        onChange={handleDistrict}
        getOptionLabel={option => option.name}
        isOptionEqualToValue={(option, selected) => option.code === selected.code}
        noOptionsText='Pilih kabupaten/kota terlebih dahulu'
        renderInput={params => (
          <TextField
            {...params}
            label='Kecamatan'
            error={Boolean(errors?.district)}
            helperText={errors?.district}
          />
        )}
      />
    </div>
  )
}

export default RegionFieldset
