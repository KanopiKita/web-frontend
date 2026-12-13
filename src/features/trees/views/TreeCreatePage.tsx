'use client'

import dynamic from 'next/dynamic'
import { useState } from 'react'

import {
  Alert,
  Box,
  Button,
  Card,
  CircularProgress,
  Divider,
  FormControlLabel,
  MenuItem,
  Stack,
  Step,
  StepLabel,
  Stepper,
  TextField,
  ToggleButton,
  ToggleButtonGroup,
  Typography
} from '@mui/material'

import { useRouter } from 'next/navigation'

import { insideArea } from '../lib'
import { treeError } from '../errors'
import { useTreeCreatePage } from '../hooks/useTreeCreatePage'
import { healthLabels } from '../lib'
import type { TreeCreateFormValues } from '../types'

const TreeLocationMap = dynamic(() => import('../components/TreeLocationMap'), {
  ssr: false,
  loading: () => (
    <Stack alignItems='center' sx={{ py: 10 }}>
      <CircularProgress />
      <Typography sx={{ mt: 2 }} color='text.secondary'>
        Memuat peta…
      </Typography>
    </Stack>
  )
})

export default function TreeCreatePage() {
  const router = useRouter()
  const page = useTreeCreatePage()
  const {
    register,
    watch,
    setValue,
    formState: { errors }
  } = page.form
  const mode = watch('mode')
  const areaId = watch('areaId')
  const speciesId = watch('speciesId')
  const quantity = watch('quantity')
  const latitude = watch('latitude')
  const longitude = watch('longitude')
  const metadataLoading = page.areas.isPending || page.species.isPending || !page.profile
  const canBulk = page.profile?.active_role !== 'SURVEYOR'
  const [activeStep, setActiveStep] = useState(0)

  if (page.session.isError) {
    return <Alert severity='error'>{treeError(page.session.error)}</Alert>
  }

  if (!page.profile) {
    return (
      <Stack alignItems='center' sx={{ py: 10 }}>
        <CircularProgress />
        <Typography sx={{ mt: 2 }} color='text.secondary'>
          Memuat akses inventaris…
        </Typography>
      </Stack>
    )
  }

  if (!page.canCreate) {
    return <Alert severity='warning'>Anda tidak memiliki izin mendaftarkan pohon.</Alert>
  }

  const nextStep = async () => {
    const valid = await page.form.trigger([
      'areaId',
      'speciesId',
      'barcode',
      'health',
      'price',
      'saveTemplate',
      'templateName',
      'templateId'
    ])

    if (valid) setActiveStep(1)
  }

  return (
    <Box
      component='form'
      onSubmit={event => {
        if (activeStep === 0) {
          event.preventDefault()
          void nextStep()
          return
        }
        void page.submit(event)
      }}
    >
      <Stack spacing={3}>
        <Stack direction='row' justifyContent='space-between' alignItems='flex-start' gap={2} flexWrap='wrap'>
          <Box>
            <Button
              variant='text'
              startIcon={<i className='ri-arrow-left-line' />}
              onClick={() => router.push('/dashboard/trees')}
              sx={{ px: 0, mb: 1 }}
            >
              Kembali ke inventaris pohon
            </Button>
            <Typography variant='h5' sx={{ fontWeight: 700 }}>
              Daftarkan Pohon
            </Typography>
            <Typography variant='body2' color='text.secondary'>
              Tambah satu pohon atau beberapa pohon sekaligus dengan titik lokasi di peta.
            </Typography>
          </Box>
          <Button variant='outlined' onClick={() => router.push('/dashboard/trees')} disabled={page.pending}>
            Batal
          </Button>
        </Stack>

        {page.error && (
          <Alert severity='error' onClose={() => undefined}>
            {page.error}
          </Alert>
        )}
        {page.areas.isError && <Alert severity='error'>{treeError(page.areas.error)}</Alert>}
        {page.species.isError && <Alert severity='error'>{treeError(page.species.error)}</Alert>}
        {page.templates.isError && (
          <Alert severity='warning'>Template pohon gagal dimuat: {treeError(page.templates.error)}</Alert>
        )}

        <Stepper activeStep={activeStep} sx={{ px: { xs: 0, sm: 2 }, py: 1 }}>
          <Step>
            <StepLabel>Data Pohon</StepLabel>
          </Step>
          <Step>
            <StepLabel>{mode === 'BULK' ? 'Titik di Kawasan' : 'Lokasi Pohon'}</StepLabel>
          </Step>
        </Stepper>

        {activeStep === 0 && (
        <Card sx={{ p: 3 }}>
          <Stack spacing={3}>
            <Box>
              <Typography variant='subtitle1' sx={{ fontWeight: 700, mb: 1 }}>
                1. Data Pohon
              </Typography>
              <ToggleButtonGroup
                exclusive
                size='small'
                value={mode}
                onChange={(_, value: 'SINGLE' | 'BULK' | null) => value && setValue('mode', value)}
                disabled={page.pending}
              >
                <ToggleButton value='SINGLE'>Single Create</ToggleButton>
                <ToggleButton value='BULK' disabled={!canBulk}>
                  Bulk Create
                </ToggleButton>
              </ToggleButtonGroup>
              {!canBulk && (
                <Typography variant='caption' color='text.secondary' display='block' sx={{ mt: 1 }}>
                  Bulk create tersedia untuk Admin/Pengelola Kawasan. Surveyor menggunakan single create per penugasan.
                </Typography>
              )}
            </Box>

            <Box
              sx={{
                display: 'grid',
                gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' },
                gap: 2.5
              }}
            >
              <TextField
                select
                label='Gunakan template'
                value={watch('templateId')}
                onChange={event => page.applyTemplate(event.target.value)}
                disabled={page.pending || page.templates.isPending}
                helperText={
                  page.templateOptions?.length
                    ? 'Template mengisi spesies, kondisi, harga, dan kawasan.'
                    : 'Belum ada template. Simpan pohon pertama sebagai template.'
                }
                fullWidth
              >
                <MenuItem value=''>Tanpa template</MenuItem>
                {page.templateOptions?.map(template => (
                  <MenuItem key={template.id} value={template.id}>
                    {template.name} — {template.species?.localName ?? template.species_id}
                  </MenuItem>
                ))}
              </TextField>

              <TextField
                select
                label='Kawasan'
                required
                value={areaId}
                onChange={event => {
                  setValue('areaId', event.target.value, { shouldValidate: true })
                  setValue('latitude', '')
                  setValue('longitude', '')
                  page.clearPoints()
                }}
                error={Boolean(errors.areaId)}
                helperText={errors.areaId?.message}
                disabled={page.pending || metadataLoading}
                fullWidth
              >
                {page.areas.data?.map(area => (
                  <MenuItem key={area.id} value={area.id}>
                    {area.name}
                    {!area.boundaries_geojson ? ' — belum memiliki batas' : ''}
                  </MenuItem>
                ))}
              </TextField>

              <TextField
                select
                label='Spesies Pohon'
                required
                value={speciesId}
                onChange={event => setValue('speciesId', event.target.value, { shouldValidate: true })}
                error={Boolean(errors.speciesId)}
                helperText={errors.speciesId?.message}
                disabled={page.pending || metadataLoading}
                fullWidth
              >
                {page.species.data?.map(species => (
                  <MenuItem key={species.id} value={species.id}>
                    {species.localName} ({species.scientificName})
                  </MenuItem>
                ))}
              </TextField>

              <TextField
                select
                label='Kondisi Pohon'
                value={watch('health')}
                onChange={event => setValue('health', event.target.value as TreeCreateFormValues['health'])}
                disabled={page.pending}
                fullWidth
              >
                {Object.entries(healthLabels).map(([value, label]) => (
                  <MenuItem key={value} value={value}>
                    {label}
                  </MenuItem>
                ))}
              </TextField>

              <TextField
                label='Harga Adopsi (Rp)'
                type='number'
                {...register('price')}
                disabled={page.pending}
                error={Boolean(errors.price)}
                helperText={errors.price?.message ?? 'Kosongkan untuk mengikuti harga paket.'}
                fullWidth
              />

              {mode === 'SINGLE' && (
                <TextField
                  label='Tag Barcode / QR (opsional)'
                  {...register('barcode')}
                  disabled={page.pending}
                  error={Boolean(errors.barcode)}
                  helperText={errors.barcode?.message ?? 'Tidak dicopy dari template.'}
                  fullWidth
                />
              )}

              <Box sx={{ gridColumn: { md: '1 / -1' } }}>
                <Box
                  onDragOver={event => event.preventDefault()}
                  onDrop={event => {
                    event.preventDefault()
                    if (!page.pending) page.chooseImage(event.dataTransfer.files[0])
                  }}
                  sx={{ p: 2, border: '1px dashed', borderColor: 'divider', borderRadius: 1 }}
                >
                  <Typography variant='subtitle2'>Foto Pohon</Typography>
                  <Typography variant='caption' color='text.secondary' display='block' sx={{ mb: 1 }}>
                    JPG / PNG · maksimal 5 MB.{mode === 'BULK' ? ' Satu foto digunakan untuk semua pohon pada batch.' : ''}
                  </Typography>
                  {page.preview && (
                    <Box
                      component='img'
                      src={page.preview}
                      alt='Preview foto pohon'
                      sx={{ width: '100%', maxWidth: 320, height: 180, objectFit: 'cover', borderRadius: 1, mb: 1 }}
                    />
                  )}
                  <Stack direction='row' spacing={1}>
                    <Button component='label' size='small' variant='outlined' disabled={page.pending}>
                      Pilih Foto
                      <input
                        hidden
                        type='file'
                        accept='.jpg,.jpeg,.png'
                        onChange={event => {
                          page.chooseImage(event.target.files?.[0])
                          event.target.value = ''
                        }}
                      />
                    </Button>
                    {(page.file || page.preview) && (
                      <Button size='small' color='error' disabled={page.pending} onClick={page.removeImage}>
                        Hapus Foto
                      </Button>
                    )}
                  </Stack>
                </Box>
              </Box>

              <Box sx={{ gridColumn: { md: '1 / -1' } }}>
                <Divider sx={{ mb: 2 }} />
                <FormControlLabel
                  control={
                    <input
                      type='checkbox'
                      {...register('saveTemplate')}
                      disabled={page.pending || !page.canSaveTemplate}
                    />
                  }
                  label='Simpan data pohon ini sebagai template'
                />
                {watch('saveTemplate') && (
                  <TextField
                    label='Nama Template'
                    {...register('templateName')}
                    error={Boolean(errors.templateName)}
                    helperText={errors.templateName?.message ?? 'Contoh: Akasia — Muara Gembong'}
                    disabled={page.pending}
                    sx={{ mt: 1, maxWidth: 420 }}
                    fullWidth
                  />
                )}
                {!page.canSaveTemplate && (
                  <Typography variant='caption' color='text.secondary' display='block'>
                    Role Anda dapat memakai template, tetapi tidak dapat membuat template baru.
                  </Typography>
                )}
              </Box>
            </Box>
          </Stack>
        </Card>
        )}

        {activeStep === 1 && (
        <Card sx={{ p: 3 }}>
          <Stack spacing={2}>
            <Box>
              <Typography variant='subtitle1' sx={{ fontWeight: 700 }}>
                2. {mode === 'BULK' ? 'Titik di Kawasan (Bulk)' : 'Titik di Kawasan'}
              </Typography>
              <Typography variant='body2' color='text.secondary'>
                {mode === 'BULK'
                  ? `Klik ${quantity || 0} titik di dalam kawasan. Titik ke-${page.points.length + 1} berikutnya.`
                  : 'Klik satu titik di peta atau isi koordinat manual.'}
              </Typography>
            </Box>

            {mode === 'BULK' && (
              <TextField
                label='Jumlah Pohon'
                type='number'
                {...register('quantity', { valueAsNumber: true })}
                disabled={page.pending}
                error={Boolean(errors.quantity)}
                helperText={errors.quantity?.message ?? `Klik ${quantity || 0} titik pada peta.`}
                sx={{ maxWidth: 260 }}
                fullWidth
              />
            )}

            <TreeLocationMap
              speciesId={speciesId}
              area={page.area}
              latitude={mode === 'SINGLE' && latitude.trim() ? Number(latitude) : null}
              longitude={mode === 'SINGLE' && longitude.trim() ? Number(longitude) : null}
              trees={page.trees.data ?? []}
              disabled={page.pending || !areaId}
              onPick={(lat, lon) => {
                setValue('latitude', lat.toFixed(7), { shouldValidate: true, shouldDirty: true })
                setValue('longitude', lon.toFixed(7), { shouldValidate: true, shouldDirty: true })
              }}
              points={mode === 'BULK' ? page.points : []}
              onPickPoint={mode === 'BULK' ? page.addPoint : undefined}
            />

            {mode === 'SINGLE' ? (
              <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
                <TextField
                  label='Latitude'
                  slotProps={{ inputLabel: { shrink: true } }}
                  {...register('latitude')}
                  error={Boolean(errors.latitude)}
                  helperText={errors.latitude?.message}
                  disabled={page.pending}
                  fullWidth
                />
                <TextField
                  label='Longitude'
                  slotProps={{ inputLabel: { shrink: true } }}
                  {...register('longitude')}
                  error={Boolean(errors.longitude)}
                  helperText={errors.longitude?.message}
                  disabled={page.pending}
                  fullWidth
                />
                <TextField
                  label='Akurasi (m, opsional)'
                  slotProps={{ inputLabel: { shrink: true } }}
                  {...register('accuracy')}
                  error={Boolean(errors.accuracy)}
                  helperText={errors.accuracy?.message}
                  disabled={page.pending}
                  fullWidth
                />
              </Stack>
            ) : (
              <Stack direction='row' spacing={1} flexWrap='wrap' alignItems='center'>
                <Typography variant='body2' sx={{ fontWeight: 700 }}>
                  {page.points.length} / {quantity || 0} titik
                </Typography>
                <Button size='small' variant='outlined' onClick={page.removeLastPoint} disabled={!page.points.length || page.pending}>
                  Undo Titik
                </Button>
                <Button size='small' color='error' variant='outlined' onClick={page.clearPoints} disabled={!page.points.length || page.pending}>
                  Hapus Semua Titik
                </Button>
              </Stack>
            )}

            {areaId && !page.area?.boundaries_geojson && (
              <Alert severity='warning'>Kawasan ini belum memiliki batas polygon. Buat batas terlebih dahulu.</Alert>
            )}
            {mode === 'SINGLE' && latitude && longitude && page.area && !insideArea(page.area, Number(latitude), Number(longitude)) && (
              <Alert severity='warning'>Koordinat berada di luar batas kawasan.</Alert>
            )}
          </Stack>
        </Card>
        )}

        <Stack direction='row' justifyContent='flex-end' spacing={2}>
          <Button variant='outlined' onClick={() => router.push('/dashboard/trees')} disabled={page.pending}>
            Batal
          </Button>
          {activeStep === 1 && (
            <Button variant='outlined' onClick={() => setActiveStep(0)} disabled={page.pending}>
              Kembali ke Data
            </Button>
          )}
          {activeStep === 0 ? (
            <Button variant='contained' onClick={() => void nextStep()} disabled={page.pending || metadataLoading}>
              Lanjut ke Titik
            </Button>
          ) : (
            <Button
              type='submit'
              variant='contained'
              disabled={
                page.pending ||
                metadataLoading ||
                !page.area?.boundaries_geojson ||
                (mode === 'BULK' && page.points.length !== quantity)
              }
            >
              {page.pending ? 'Menyimpan…' : mode === 'BULK' ? `Simpan ${quantity || 0} Pohon` : 'Simpan Pohon'}
            </Button>
          )}
        </Stack>
      </Stack>
    </Box>
  )
}
