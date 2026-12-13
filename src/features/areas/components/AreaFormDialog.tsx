'use client'

import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import {
  Alert,
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  MenuItem,
  Stack,
  TextField,
  Typography
} from '@mui/material'
import { areaFormSchema } from '../schemas'
import { validateDocument } from '../lib'
import { areaError } from '../errors'
import type { AreaFormProps, AreaFormValues } from '../types'

export default function AreaFormDialog({
  open,
  area,
  platform,
  organizations,
  organizationsLoading,
  organizationsError,
  pending,
  error,
  onSave,
  onClose
}: AreaFormProps) {
  const [file, setFile] = useState<File | null>(null)
  const [fileError, setFileError] = useState<string | null>(null)
  const form = useForm<AreaFormValues>({
    resolver: zodResolver(areaFormSchema),
    defaultValues: { name: '', description: '', org_id: '' }
  })
  useEffect(() => {
    if (!open) return
    form.reset({ name: area?.name ?? '', description: area?.description ?? '', org_id: area?.ownerOrgId ?? '' })
    setFile(null)
    setFileError(null)
  }, [open, area?.id, form])
  const selectFile = (selected: File | undefined) => {
    if (!selected) return
    try {
      validateDocument(selected)
      setFile(selected)
      setFileError(null)
    } catch (error) {
      setFileError(areaError(error))
    }
  }
  return (
    <Dialog open={open} onClose={pending ? undefined : onClose} maxWidth='sm' fullWidth>
      <Box
        component='form'
        onSubmit={form.handleSubmit(async values => {
          if (platform && !area && !values.org_id) {
            form.setError('org_id', { message: 'Pilih organisasi pengelola.' })
            return
          }
          await onSave(values, file)
        })}
      >
        <DialogTitle>{area ? 'Edit Informasi Kawasan' : 'Tambah Kawasan'}</DialogTitle>
        <DialogContent dividers>
          <Stack spacing={3}>
            {error && <Alert severity='error'>{error}</Alert>}
            <TextField
              label='Nama Kawasan'
              required
              disabled={pending}
              {...form.register('name')}
              error={Boolean(form.formState.errors.name)}
              helperText={form.formState.errors.name?.message}
            />
            <TextField
              label='Deskripsi / Informasi Umum'
              multiline
              rows={3}
              disabled={pending}
              {...form.register('description')}
              error={Boolean(form.formState.errors.description)}
              helperText={form.formState.errors.description?.message}
            />
            {platform && !area && (
              <>
                {organizationsError && <Alert severity='error'>{organizationsError}</Alert>}
                <TextField
                  select
                  label='Organisasi Pengelola'
                  disabled={pending || organizationsLoading}
                  value={form.watch('org_id')}
                  onChange={event => form.setValue('org_id', event.target.value)}
                  error={Boolean(form.formState.errors.org_id)}
                  helperText={
                    form.formState.errors.org_id?.message ?? (organizationsLoading ? 'Memuat organisasi…' : undefined)
                  }
                >
                  {organizations.map(org => (
                    <MenuItem key={org.id} value={org.id}>
                      {org.name}
                    </MenuItem>
                  ))}
                </TextField>
              </>
            )}
            <Box
              onDragOver={event => event.preventDefault()}
              onDrop={event => {
                event.preventDefault()
                if (!pending) selectFile(event.dataTransfer.files[0])
              }}
              sx={{ border: '1px dashed', borderColor: 'divider', borderRadius: 1, p: 3 }}
            >
              <Typography variant='subtitle2'>Dokumen SK / Perjanjian (opsional)</Typography>
              <Typography variant='body2' color='text.secondary' sx={{ mb: 2 }}>
                Tarik file ke sini atau pilih file. PDF, JPG, PNG · maksimal 5 MB · disimpan privat di MinIO.
              </Typography>
              <Button component='label' variant='outlined' size='small' disabled={pending}>
                Pilih File
                <input
                  hidden
                  type='file'
                  accept='.pdf,.jpg,.jpeg,.png'
                  onChange={event => {
                    selectFile(event.target.files?.[0])
                    event.target.value = ''
                  }}
                />
              </Button>
              {file && (
                <Stack direction='row' alignItems='center' spacing={1} sx={{ mt: 1 }}>
                  <Typography variant='body2' sx={{ overflowWrap: 'anywhere' }}>
                    {file.name} ({Math.ceil(file.size / 1024)} KB)
                  </Typography>
                  <Button size='small' disabled={pending} onClick={() => setFile(null)}>
                    Hapus
                  </Button>
                </Stack>
              )}
              {area?.documents?.map(document => (
                <Typography key={document.id} variant='caption' display='block' color='text.secondary' sx={{ mt: 1 }}>
                  Tersimpan: {document.name}
                </Typography>
              ))}
              {fileError && (
                <Alert severity='error' sx={{ mt: 2 }}>
                  {fileError}
                </Alert>
              )}
            </Box>
            <Alert severity='info'>
              Batas kawasan dibuat setelah menyimpan, melalui panel kawasan di sebelah kanan peta.
            </Alert>
          </Stack>
        </DialogContent>
        <DialogActions sx={{ p: 3 }}>
          <Button onClick={onClose} disabled={pending}>
            Batal
          </Button>
          <Button type='submit' variant='contained' disabled={pending}>
            {pending ? 'Menyimpan…' : 'Simpan Kawasan'}
          </Button>
        </DialogActions>
      </Box>
    </Dialog>
  )
}
