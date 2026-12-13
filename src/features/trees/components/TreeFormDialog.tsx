'use client'

import dynamic from 'next/dynamic'
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  MenuItem,
  Stack,
  TextField,
  Typography
} from '@mui/material'
import { useTreeForm } from '../hooks/useTreeForm'
import { healthLabels } from '../lib'
import { treeError } from '../errors'
import type { TreeFormDialogProps, TreeFormValues } from '../types'

const TreeLocationMap = dynamic(() => import('./TreeLocationMap'), {
  ssr: false,
  loading: () => (
    <Stack alignItems='center' sx={{ py: 8 }}>
      <CircularProgress />
    </Stack>
  )
})

export default function TreeFormDialog(props: TreeFormDialogProps) {
  const page = useTreeForm(props)
  const {
    register,
    watch,
    setValue,
    formState: { errors }
  } = page.form
  const lat = watch('latitude'),
    lon = watch('longitude')
  const metadataLoading = page.areas.isPending || page.species.isPending || !page.profile
  return (
    <Dialog open={props.open} onClose={page.pending ? undefined : props.onClose} maxWidth='lg' fullWidth>
      <Box component='form' onSubmit={page.submit}>
        <DialogTitle>{props.tree ? 'Edit Pohon' : 'Daftarkan Pohon di Kawasan'}</DialogTitle>
        <DialogContent dividers>
          <Stack spacing={2}>
            {page.error && <Alert severity='error'>{page.error}</Alert>}
            {page.session.isError && <Alert severity='error'>{treeError(page.session.error)}</Alert>}
            {page.areas.isError && (
              <Alert severity='error' action={<Button onClick={() => void page.areas.refetch()}>Coba Lagi</Button>}>
                {treeError(page.areas.error)}
              </Alert>
            )}
            {page.species.isError && (
              <Alert severity='error' action={<Button onClick={() => void page.species.refetch()}>Coba Lagi</Button>}>
                {treeError(page.species.error)}
              </Alert>
            )}
            {page.trees.isError && (
              <Alert severity='warning'>Titik pohon lain gagal dimuat: {treeError(page.trees.error)}</Alert>
            )}
            {metadataLoading && <Typography color='text.secondary'>Memuat kawasan dan spesies…</Typography>}
            <Box
              sx={{
                display: 'grid',
                gridTemplateColumns: { xs: '1fr', md: 'minmax(0, 1.4fr) minmax(280px, 1fr)' },
                gap: 3
              }}
            >
              <Stack spacing={2}>
                <TextField
                  select
                  label='Kawasan'
                  required
                  disabled={page.pending || Boolean(props.tree) || metadataLoading}
                  value={watch('areaId')}
                  onChange={event => {
                    setValue('areaId', event.target.value, { shouldValidate: true })
                    setValue('latitude', '')
                    setValue('longitude', '')
                  }}
                  error={Boolean(errors.areaId)}
                  helperText={errors.areaId?.message}
                >
                  {page.areas.data?.map(area => (
                    <MenuItem key={area.id} value={area.id}>
                      {area.name}
                      {!area.boundaries_geojson ? ' — belum memiliki batas' : ''}
                    </MenuItem>
                  ))}
                </TextField>
                <TreeLocationMap
                  speciesId={watch('speciesId')}
                  area={page.area}
                  latitude={lat.trim() ? Number(lat) : null}
                  longitude={lon.trim() ? Number(lon) : null}
                  trees={page.trees.data ?? []}
                  excludedId={props.tree?.id}
                  disabled={page.pending}
                  onPick={(latitude, longitude) => {
                    setValue('latitude', latitude.toFixed(7), { shouldValidate: true, shouldDirty: true })
                    setValue('longitude', longitude.toFixed(7), { shouldValidate: true, shouldDirty: true })
                  }}
                />
                <Stack direction='row' spacing={2}>
                  <TextField
                    fullWidth
                    label='Latitude'
                    slotProps={{ inputLabel: { shrink: true } }}
                    {...register('latitude')}
                    error={Boolean(errors.latitude)}
                    helperText={errors.latitude?.message}
                    disabled={page.pending}
                  />
                  <TextField
                    fullWidth
                    label='Longitude'
                    slotProps={{ inputLabel: { shrink: true } }}
                    {...register('longitude')}
                    error={Boolean(errors.longitude)}
                    helperText={errors.longitude?.message}
                    disabled={page.pending}
                  />
                </Stack>
                {!props.tree && (
                  <TextField
                    label='Estimasi ketelitian posisi (meter, opsional)'
                    slotProps={{ inputLabel: { shrink: true } }}
                    {...register('accuracy')}
                    error={Boolean(errors.accuracy)}
                    helperText={errors.accuracy?.message ?? 'Titik dipilih manual, bukan klaim hasil pengukuran GPS.'}
                    disabled={page.pending}
                  />
                )}
              </Stack>
              <Stack spacing={2}>
                <TextField
                  select
                  label='Spesies Pohon'
                  required
                  disabled={page.pending || metadataLoading}
                  value={watch('speciesId')}
                  onChange={event => setValue('speciesId', event.target.value, { shouldValidate: true })}
                  error={Boolean(errors.speciesId)}
                  helperText={errors.speciesId?.message}
                >
                  {page.species.data?.map(species => (
                    <MenuItem key={species.id} value={species.id}>
                      {species.localName} ({species.scientificName})
                    </MenuItem>
                  ))}
                </TextField>
                <TextField
                  label='Tag Barcode / QR (opsional)'
                  slotProps={{ inputLabel: { shrink: true } }}
                  {...register('barcode')}
                  disabled={page.pending}
                  error={Boolean(errors.barcode)}
                  helperText={errors.barcode?.message}
                />
                <TextField
                  select
                  label='Kondisi Pohon'
                  value={watch('health')}
                  disabled={page.pending}
                  onChange={event => setValue('health', event.target.value as TreeFormValues['health'])}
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
                  helperText={
                    errors.price?.message ?? 'Kosongkan untuk mengikuti harga paket. Harga ini dipakai saat checkout.'
                  }
                  slotProps={{ inputLabel: { shrink: true }, htmlInput: { min: 1, max: 1000000000, step: 1 } }}
                />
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
                    JPG / PNG · maksimal 5 MB · pilih atau tarik file ke sini.
                  </Typography>
                  {page.preview && (
                    <Box
                      component='img'
                      src={page.preview}
                      alt='Preview foto pohon'
                      sx={{ width: '100%', height: 180, objectFit: 'cover', borderRadius: 1, mb: 1 }}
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
                    {page.preview && (
                      <Button size='small' color='error' disabled={page.pending} onClick={page.removeImage}>
                        Hapus Foto
                      </Button>
                    )}
                  </Stack>
                  {page.file && (
                    <Typography variant='caption' sx={{ overflowWrap: 'anywhere' }}>
                      {page.file.name}
                    </Typography>
                  )}
                </Box>
                <Alert severity='info'>
                  Pohon baru menjadi kandidat dan langsung tampil sebagai titik di WebGIS internal. Publikasi tetap
                  membutuhkan review admin.
                </Alert>
                {props.tree && (
                  <Typography variant='caption' color='text.secondary'>
                    Perubahan lokasi, spesies atau kondisi mengembalikan pohon ke status menunggu review.
                  </Typography>
                )}
              </Stack>
            </Box>
          </Stack>
        </DialogContent>
        <DialogActions sx={{ p: 3 }}>
          <Button disabled={page.pending} onClick={props.onClose}>
            Batal
          </Button>
          <Button
            type='submit'
            variant='contained'
            disabled={page.pending || metadataLoading || !page.canCreate || !page.area?.boundaries_geojson}
          >
            {page.pending ? 'Menyimpan…' : 'Simpan Pohon'}
          </Button>
        </DialogActions>
      </Box>
    </Dialog>
  )
}
