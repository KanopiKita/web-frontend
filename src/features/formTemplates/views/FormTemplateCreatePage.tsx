'use client'

import { useRouter } from 'next/navigation'

import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Card from '@mui/material/Card'
import Chip from '@mui/material/Chip'
import Divider from '@mui/material/Divider'
import FormControlLabel from '@mui/material/FormControlLabel'
import IconButton from '@mui/material/IconButton'
import MenuItem from '@mui/material/MenuItem'
import Stack from '@mui/material/Stack'
import Switch from '@mui/material/Switch'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'

import { Controller, useFieldArray } from 'react-hook-form'

import SelectOptionsInput from '../components/SelectOptionsInput'
import { useFormTemplateCreatePage } from '../hooks/useFormTemplateCreatePage'
import { assignFieldNames, TASK_OPTIONS } from '../lib'

const LIST_PATH = '/dashboard/master/form-templates'

const FIELD_TYPE_OPTIONS = [
  { value: 'number', label: 'Angka (number)' },
  { value: 'text', label: 'Teks singkat (text)' },
  { value: 'textarea', label: 'Teks panjang (textarea)' },
  { value: 'select', label: 'Pilihan (select)' },
  { value: 'boolean', label: 'Ya / Tidak (boolean)' },
  { value: 'barcode', label: 'Kode / Barcode' }
]

const primaryButtonSx = {
  bgcolor: '#176B4D',
  color: '#ffffff',
  '&:hover': { bgcolor: '#104D39' }
} as const

function SectionTitle({
  step,
  title,
  description
}: {
  step: string
  title: string
  description: string
}) {
  return (
    <Box>
      <Stack direction='row' spacing={1.25} alignItems='center'>
        <Box
          sx={{
            width: 28,
            height: 28,
            borderRadius: '8px',
            bgcolor: 'rgba(23, 107, 77, 0.1)',
            color: '#176B4D',
            display: 'grid',
            placeItems: 'center',
            fontSize: '0.8125rem',
            fontWeight: 700,
            flexShrink: 0
          }}
        >
          {step}
        </Box>
        <Typography variant='subtitle1' sx={{ fontWeight: 700 }}>
          {title}
        </Typography>
      </Stack>
      <Typography variant='body2' color='text.secondary' sx={{ mt: 0.75 }}>
        {description}
      </Typography>
    </Box>
  )
}

export default function FormTemplateCreatePage() {
  const router = useRouter()
  const page = useFormTemplateCreatePage()
  const {
    register,
    control,
    watch,
    formState: { errors }
  } = page.form
  const { fields, append, remove } = useFieldArray({ control, name: 'fields' })
  const watchedFields = watch('fields') ?? []
  const fieldsWithKeys = assignFieldNames(watchedFields)
  const status = watch('status')
  const submitLabel = page.submitting
    ? 'Menyimpan...'
    : status === 'DRAFT'
      ? 'Simpan sebagai Draft'
      : 'Terbitkan Template'

  const actions = (
    <Stack direction='row' spacing={1.5} alignItems='center' flexWrap='wrap'>
      <Button variant='outlined' size='small' onClick={() => router.push(LIST_PATH)} disabled={page.submitting}>
        Batal
      </Button>
      <Button type='submit' variant='contained' size='small' disabled={page.submitting} sx={primaryButtonSx}>
        {submitLabel}
      </Button>
    </Stack>
  )

  return (
    <Box component='form' noValidate onSubmit={page.submitForm}>
      <Stack spacing={3}>
        <Stack
          direction={{ xs: 'column', md: 'row' }}
          justifyContent='space-between'
          alignItems={{ xs: 'flex-start', md: 'center' }}
          gap={2}
          flexWrap='wrap'
        >
          <Box>
            <Button
              variant='text'
              size='small'
              startIcon={<i className='ri-arrow-left-line' />}
              onClick={() => router.push(LIST_PATH)}
              sx={{ px: 0, mb: 0.5, color: 'text.secondary', textTransform: 'none' }}
            >
              Kembali ke Master Template Form
            </Button>
            <Typography variant='h5' sx={{ fontWeight: 700 }}>
              Buat Versi Form Template Baru
            </Typography>
            <Typography variant='body2' color='text.secondary'>
              Susun versi baru template form survei lapangan beserta field dinamis dan aturan foto bukti.
            </Typography>
          </Box>
          {actions}
        </Stack>

        {page.feedback && (
          <Alert severity={page.feedback.type} onClose={page.clearFeedback} sx={{ borderRadius: '12px' }}>
            {page.feedback.message}
          </Alert>
        )}

        <Card sx={{ p: { xs: 2.5, md: 3 } }}>
          <Stack spacing={2.5}>
            <SectionTitle
              step='1'
              title='Informasi Template'
              description='Tentukan jenis tugas survei, nomor versi, dan status penerbitan template.'
            />
            <Box
              sx={{
                display: 'grid',
                gridTemplateColumns: { xs: '1fr', md: 'minmax(0, 2fr) minmax(0, 1fr) minmax(0, 1fr)' },
                gap: 2,
                alignItems: 'start'
              }}
            >
              <Controller
                name='taskType'
                control={control}
                render={({ field }) => (
                  <TextField {...field} select fullWidth label='Tipe Tugas Survei'>
                    {TASK_OPTIONS.map(option => (
                      <MenuItem key={option.value} value={option.value}>
                        {option.label}
                      </MenuItem>
                    ))}
                  </TextField>
                )}
              />
              <TextField
                fullWidth
                type='number'
                label='Nomor Versi'
                {...register('version', { valueAsNumber: true })}
                error={Boolean(errors.version)}
                helperText={errors.version?.message}
                required
              />
              <Controller
                name='status'
                control={control}
                render={({ field }) => (
                  <TextField {...field} select fullWidth label='Status Template'>
                    <MenuItem value='PUBLISHED'>PUBLISHED — Langsung aktif</MenuItem>
                    <MenuItem value='DRAFT'>DRAFT — Simpan dulu</MenuItem>
                  </TextField>
                )}
              />
            </Box>

            <Divider />

            <SectionTitle
              step='2'
              title='Aturan Foto Bukti'
              description='Batasi jumlah foto bukti yang wajib dilampirkan surveyor saat mengisi form.'
            />
            <Box
              sx={{
                display: 'grid',
                gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' },
                gap: 2,
                alignItems: 'start'
              }}
            >
              <TextField
                fullWidth
                type='number'
                label='Minimal Foto Bukti'
                {...register('minPhotos', { valueAsNumber: true })}
                error={Boolean(errors.minPhotos)}
                helperText={errors.minPhotos?.message}
              />
              <TextField
                fullWidth
                type='number'
                label='Maksimal Foto Bukti'
                {...register('maxPhotos', { valueAsNumber: true })}
                error={Boolean(errors.maxPhotos)}
                helperText={errors.maxPhotos?.message}
              />
            </Box>
          </Stack>
        </Card>

        <Card sx={{ p: { xs: 2.5, md: 3 } }}>
          <Stack spacing={2.5}>
            <Stack
              direction={{ xs: 'column', sm: 'row' }}
              justifyContent='space-between'
              alignItems={{ xs: 'flex-start', sm: 'center' }}
              gap={2}
            >
              <SectionTitle
                step='3'
                title='Field Formulir Dinamis'
                description='Tambahkan variabel input yang akan diisi surveyor. Kunci data dibuat otomatis dari label tampilan.'
              />
              <Button
                type='button'
                variant='outlined'
                size='small'
                startIcon={<i className='ri-add-line' />}
                onClick={() =>
                  append({
                    name: '',
                    label: '',
                    type: 'text',
                    required: false,
                    options: [],
                    min: undefined,
                    max: undefined
                  })
                }
                sx={{ textTransform: 'none', flexShrink: 0 }}
              >
                Tambah Field
              </Button>
            </Stack>

            {typeof errors.fields?.message === 'string' && (
              <Alert severity='error' sx={{ borderRadius: '10px' }}>
                {errors.fields.message}
              </Alert>
            )}

            <Stack spacing={2}>
              {fields.map((field, index) => {
                const type = watchedFields[index]?.type ?? 'text'
                const fieldKey = fieldsWithKeys[index]?.name ?? ''
                const rowErrors = errors.fields?.[index]
                const typeLabel = FIELD_TYPE_OPTIONS.find(option => option.value === type)?.label ?? type

                return (
                  <Box
                    key={field.id}
                    sx={{
                      p: { xs: 2, md: 2.5 },
                      border: '1px solid',
                      borderColor: 'divider',
                      borderRadius: '12px',
                      bgcolor: 'background.paper'
                    }}
                  >
                    <Stack spacing={2}>
                      <Stack direction='row' justifyContent='space-between' alignItems='center' gap={1}>
                        <Stack direction='row' spacing={1} alignItems='center' flexWrap='wrap' useFlexGap>
                          <Typography variant='subtitle2' sx={{ fontWeight: 700 }}>
                            Field #{index + 1}
                          </Typography>
                          <Chip
                            size='small'
                            label={typeLabel}
                            variant='outlined'
                            sx={{ height: 24, fontSize: '0.75rem' }}
                          />
                          {fieldKey && (
                            <Chip
                              size='small'
                              label={`key: ${fieldKey}`}
                              variant='outlined'
                              sx={{
                                height: 24,
                                fontSize: '0.75rem',
                                color: 'text.secondary',
                                borderStyle: 'dashed',
                                fontFamily: 'monospace'
                              }}
                            />
                          )}
                        </Stack>
                        <IconButton
                          size='small'
                          color='error'
                          aria-label='Hapus field'
                          disabled={fields.length <= 1}
                          onClick={() => remove(index)}
                        >
                          <i className='ri-delete-bin-line' />
                        </IconButton>
                      </Stack>

                      <Box
                        sx={{
                          display: 'grid',
                          gridTemplateColumns: {
                            xs: '1fr',
                            md: 'minmax(0, 1.5fr) minmax(0, 200px)'
                          },
                          gap: 2,
                          alignItems: 'start'
                        }}
                      >
                        <TextField
                          fullWidth
                          label='Label Tampilan'
                          placeholder='Dimensi - Diameter (cm)'
                          {...register(`fields.${index}.label`)}
                          error={Boolean(rowErrors?.label)}
                          helperText={rowErrors?.label?.message}
                        />
                        <Controller
                          name={`fields.${index}.type`}
                          control={control}
                          render={({ field: typeField }) => (
                            <TextField {...typeField} select fullWidth label='Tipe'>
                              {FIELD_TYPE_OPTIONS.map(option => (
                                <MenuItem key={option.value} value={option.value}>
                                  {option.label}
                                </MenuItem>
                              ))}
                            </TextField>
                          )}
                        />
                      </Box>

                      {type === 'select' && (
                        <Controller
                          name={`fields.${index}.options`}
                          control={control}
                          render={({ field: optionsField }) => (
                            <SelectOptionsInput
                              value={optionsField.value ?? []}
                              error={rowErrors?.options?.message}
                              onChange={optionsField.onChange}
                            />
                          )}
                        />
                      )}

                      {type === 'number' && (
                        <Box
                          sx={{
                            display: 'grid',
                            gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' },
                            gap: 2,
                            alignItems: 'start'
                          }}
                        >
                          <TextField
                            fullWidth
                            type='number'
                            label='Nilai Minimum'
                            {...register(`fields.${index}.min`, {
                              setValueAs: value =>
                                value === '' || value === null ? undefined : Number(value)
                            })}
                            error={Boolean(rowErrors?.min)}
                            helperText={rowErrors?.min?.message}
                          />
                          <TextField
                            fullWidth
                            type='number'
                            label='Nilai Maksimum'
                            {...register(`fields.${index}.max`, {
                              setValueAs: value =>
                                value === '' || value === null ? undefined : Number(value)
                            })}
                            error={Boolean(rowErrors?.max)}
                            helperText={rowErrors?.max?.message}
                          />
                        </Box>
                      )}

                      <Controller
                        name={`fields.${index}.required`}
                        control={control}
                        render={({ field: requiredField }) => (
                          <FormControlLabel
                            control={
                              <Switch
                                size='small'
                                checked={Boolean(requiredField.value)}
                                onChange={(_, checked) => requiredField.onChange(checked)}
                              />
                            }
                            label='Wajib diisi'
                          />
                        )}
                      />
                    </Stack>
                  </Box>
                )
              })}
            </Stack>
          </Stack>
        </Card>

        <Stack direction='row' justifyContent='flex-end' flexWrap='wrap' gap={1.5}>
          {actions}
        </Stack>
      </Stack>
    </Box>
  )
}
