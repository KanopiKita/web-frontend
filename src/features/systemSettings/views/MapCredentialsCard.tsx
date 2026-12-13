'use client'

import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import CardHeader from '@mui/material/CardHeader'
import Chip from '@mui/material/Chip'
import MenuItem from '@mui/material/MenuItem'
import Stack from '@mui/material/Stack'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'

import { mapboxStyleOptions } from '../lib'
import type { MapCredentialsCardProps } from '../types'

const MapCredentialsCard = ({ form, tokenValid, onSubmit }: MapCredentialsCardProps) => {
  const {
    register,
    formState: { errors }
  } = form

  return (
    <Card sx={{ borderRadius: '16px', border: '1px solid #DFE7E0', height: '100%' }}>
      <CardHeader
        title={
          <Box
            sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 1 }}
          >
            <Typography variant='h6' sx={{ fontWeight: 700 }}>
              Kredensial Peta Mapbox GL JS (WebGIS)
            </Typography>
            <Chip
              label={tokenValid ? 'Token Mapbox pk.* Aktif' : 'Mode Hybrid WebGL Spec v8 (Tanpa Token)'}
              size='small'
              color={tokenValid ? 'success' : 'info'}
              sx={{ fontWeight: 700 }}
            />
          </Box>
        }
      />
      <CardContent>
        <Stack component='form' spacing={2.5} onSubmit={onSubmit}>
          <Typography variant='body2' sx={{ color: 'text.secondary' }}>
            Masukkan <strong>Mapbox Public Access Token</strong> Anda untuk mengaktifkan vector tiles resmi Mapbox (
            <code>mapbox://styles/mapbox/satellite-streets-v12</code>). Jika dikosongkan, komponen WebGIS menggunakan
            citra satelit Esri World Imagery & OpenStreetMap di atas engine WebGL.
          </Typography>

          <TextField
            fullWidth
            label='Mapbox Public Access Token (pk.eyJ...)'
            placeholder='pk.eyJ1Ijoia2Fub3Bpa2l0YSIsImEiOiJ...'
            error={Boolean(errors.mapboxToken)}
            helperText={
              errors.mapboxToken?.message ?? 'Disimpan di browser storage & digunakan langsung oleh modul /areas'
            }
            {...register('mapboxToken')}
          />

          <TextField select fullWidth label='Default Mapbox Style Layer' {...register('defaultMapStyle')}>
            {mapboxStyleOptions.map(option => (
              <MenuItem key={option.value} value={option.value}>
                {option.label}
              </MenuItem>
            ))}
          </TextField>

          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', pt: 1 }}>
            <Button
              variant='outlined'
              href='/dashboard/areas'
              startIcon={<i className='ri-map-2-line' />}
              sx={{ borderColor: '#176B4D', color: '#176B4D', fontWeight: 600 }}
            >
              Buka Peta WebGIS
            </Button>
            <Button
              type='submit'
              variant='contained'
              sx={{ bgcolor: '#176B4D', color: '#ffffff', fontWeight: 600, px: 4 }}
            >
              Simpan Kredensial Map
            </Button>
          </Box>
        </Stack>
      </CardContent>
    </Card>
  )
}

export default MapCredentialsCard
