'use client'

import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Chip from '@mui/material/Chip'
import Divider from '@mui/material/Divider'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'

import { documentTypeAccept, documentTypeLabels } from '@/libs/documents'

import type { DocumentsStepProps } from '../types'

const DocumentsStep = ({
  requirements,
  values,
  errors,
  uploads,
  uploadErrors,
  uploadingKind,
  onChange,
  onUpload,
  onRemoveUpload
}: DocumentsStepProps) => {
  return (
    <div className='flex flex-col gap-4'>
      <div>
        <Typography variant='h6' sx={{ fontWeight: 700 }}>
          Dokumen Pendukung
        </Typography>
        <Typography variant='body2' sx={{ color: 'text.secondary', mt: 0.5 }}>
          Unggah dokumen sesuai format dan ukuran yang diminta, atau gunakan tautan URL yang dapat
          diakses admin. Dokumen bertanda * wajib diisi.
        </Typography>
      </div>

      {requirements.map(requirement => {
        const uploaded = uploads[requirement.kind]
        const uploadError = uploadErrors[requirement.kind]
        const fieldError = errors[requirement.kind]
        const uploading = uploadingKind === requirement.kind
        const accept = documentTypeAccept(requirement.allowed_types)
        const allowedLabel = documentTypeLabels(requirement.allowed_types)

        return (
          <Box
            key={requirement.kind}
            sx={{
              p: 2,
              border: '1px solid',
              borderColor: uploadError || fieldError ? 'error.main' : 'divider',
              borderRadius: '10px',
              display: 'flex',
              flexDirection: 'column',
              gap: 1.5
            }}
          >
            <Box>
              <Typography variant='subtitle2' sx={{ fontWeight: 700 }}>
                {requirement.label} {requirement.is_required ? '*' : '(Opsional)'}
              </Typography>
              {requirement.description && (
                <Typography variant='caption' sx={{ color: 'text.secondary' }}>
                  {requirement.description}
                </Typography>
              )}
            </Box>

            {uploaded ? (
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
                <Chip
                  color='success'
                  size='small'
                  label={`${uploaded.name}${
                    uploaded.size ? ` (${Math.max(1, Math.round(uploaded.size / 1024))} KB)` : ''
                  }`}
                />
                {uploaded.url && (
                  <Button
                    size='small'
                    component='a'
                    href={uploaded.url}
                    target='_blank'
                    rel='noopener noreferrer'
                    sx={{ textTransform: 'none' }}
                  >
                    Lihat
                  </Button>
                )}
                <Button
                  size='small'
                  color='inherit'
                  onClick={() => onRemoveUpload(requirement.kind)}
                  sx={{ textTransform: 'none' }}
                >
                  Ganti File
                </Button>
              </Box>
            ) : (
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Button
                  variant='outlined'
                  component='label'
                  size='small'
                  disabled={uploading}
                  sx={{ textTransform: 'none' }}
                >
                  {uploading ? 'Mengunggah...' : 'Pilih File Dokumen'}
                  <input
                    hidden
                    type='file'
                    accept={accept}
                    onChange={event => {
                      const file = event.target.files?.[0]

                      if (file) onUpload(requirement.kind, file)
                      event.target.value = ''
                    }}
                  />
                </Button>
                <Typography variant='caption' sx={{ color: 'text.secondary' }}>
                  {allowedLabel} — maks. {requirement.max_size_mb} MB
                </Typography>
              </Box>
            )}

            {uploadError && <Alert severity='error'>{uploadError}</Alert>}

            <Divider>
              <Typography variant='caption' sx={{ color: 'text.secondary' }}>
                atau gunakan tautan
              </Typography>
            </Divider>

            <TextField
              fullWidth
              size='small'
              label='Tautan dokumen (opsional bila sudah upload)'
              placeholder='https://drive.google.com/...'
              helperText={fieldError || requirement.description}
              error={Boolean(fieldError)}
              value={values[requirement.kind] || ''}
              onChange={event => onChange(requirement.kind, event.target.value)}
            />
          </Box>
        )
      })}
    </div>
  )
}

export default DocumentsStep
