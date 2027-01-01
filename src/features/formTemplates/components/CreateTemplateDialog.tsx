'use client'

import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import FormControlLabel from '@mui/material/FormControlLabel'
import IconButton from '@mui/material/IconButton'
import MenuItem from '@mui/material/MenuItem'
import Switch from '@mui/material/Switch'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'

import { Controller, useFieldArray } from 'react-hook-form'

import FormDialog from '@/components/ui/FormDialog'
import { TASK_OPTIONS } from '../lib'
import type { CreateTemplateDialogProps } from '../types'

const FIELD_TYPE_OPTIONS = [
  { value: 'number', label: 'Angka (number)' },
  { value: 'text', label: 'Teks singkat (text)' },
  { value: 'textarea', label: 'Teks panjang (textarea)' },
  { value: 'select', label: 'Pilihan (select)' },
  { value: 'boolean', label: 'Ya / Tidak (boolean)' },
  { value: 'barcode', label: 'Kode / Barcode' }
]

export default function CreateTemplateDialog({
  open,
  form,
  submitting,
  onClose,
  onSubmit
}: CreateTemplateDialogProps) {
  const {
    register,
    control,
    watch,
    formState: { errors }
  } = form
  const { fields, append, remove } = useFieldArray({ control, name: 'fields' })
  const status = watch('status')

  return (
    <FormDialog
      open={open}
      title='Buat Versi Form Template Baru'
      onClose={onClose}
      onSubmit={onSubmit}
      submitting={submitting}
      submitLabel={status === 'DRAFT' ? 'Simpan sebagai Draft' : 'Terbitkan Template'}
      submittingLabel='Menyimpan...'
      maxWidth='md'
    >
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 140px 170px' }, gap: 2 }}>
        <Controller
          name='taskType'
          control={control}
          render={({ field }) => (
            <TextField {...field} select fullWidth label='Tipe Tugas Survei (Task Type)'>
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

      <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 2 }}>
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

      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 2 }}>
        <Typography variant='subtitle2' sx={{ fontWeight: 700 }}>
          Field Formulir Dinamis
        </Typography>
        <Button
          type='button'
          size='small'
          variant='outlined'
          startIcon={<i className='ri-add-line' />}
          onClick={() =>
            append({
              name: '',
              label: '',
              type: 'text',
              required: false,
              optionsText: '',
              min: undefined,
              max: undefined
            })
          }
          sx={{ textTransform: 'none' }}
        >
          Tambah Field
        </Button>
      </Box>

      {typeof errors.fields?.message === 'string' && (
        <Typography variant='caption' color='error'>
          {errors.fields.message}
        </Typography>
      )}

      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
        {fields.map((field, index) => {
          const type = watch(`fields.${index}.type`)
          const rowErrors = errors.fields?.[index]

          return (
            <Box
              key={field.id}
              sx={{
                p: 2,
                border: '1px solid',
                borderColor: 'divider',
                borderRadius: '10px',
                display: 'flex',
                flexDirection: 'column',
                gap: 1.5
              }}
            >
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Typography variant='caption' sx={{ fontWeight: 700, color: 'text.secondary' }}>
                  Field #{index + 1}
                </Typography>
                <IconButton
                  size='small'
                  color='error'
                  aria-label='Hapus field'
                  disabled={fields.length <= 1}
                  onClick={() => remove(index)}
                >
                  <i className='ri-delete-bin-line' />
                </IconButton>
              </Box>

              <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr 170px' }, gap: 1.5 }}>
                <TextField
                  size='small'
                  label='Nama Field (key)'
                  placeholder='diameter_cm'
                  {...register(`fields.${index}.name`)}
                  error={Boolean(rowErrors?.name)}
                  helperText={rowErrors?.name?.message}
                />
                <TextField
                  size='small'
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
                    <TextField
                      {...typeField}
                      select
                      size='small'
                      label='Tipe'
                    >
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
                <TextField
                  size='small'
                  label='Opsi Pilihan (pisahkan dengan koma)'
                  placeholder='SEHAT, KURANG_SEHAT, MATI'
                  {...register(`fields.${index}.optionsText`)}
                  error={Boolean(rowErrors?.optionsText)}
                  helperText={rowErrors?.optionsText?.message}
                />
              )}

              {type === 'number' && (
                <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 1.5 }}>
                  <TextField
                    size='small'
                    type='number'
                    label='Nilai Minimum'
                    {...register(`fields.${index}.min`, {
                      setValueAs: value => (value === '' || value === null ? undefined : Number(value))
                    })}
                    error={Boolean(rowErrors?.min)}
                    helperText={rowErrors?.min?.message}
                  />
                  <TextField
                    size='small'
                    type='number'
                    label='Nilai Maksimum'
                    {...register(`fields.${index}.max`, {
                      setValueAs: value => (value === '' || value === null ? undefined : Number(value))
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
            </Box>
          )
        })}
      </Box>
    </FormDialog>
  )
}
