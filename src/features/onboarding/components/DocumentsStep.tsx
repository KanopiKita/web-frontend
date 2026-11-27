'use client'

import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'

import type { DocumentsStepProps } from '../types'

const DocumentsStep = ({ requirements, values, errors, onChange }: DocumentsStepProps) => {
  return (
    <div className='flex flex-col gap-4'>
      <div>
        <Typography variant='h6' sx={{ fontWeight: 700 }}>
          Dokumen Pendukung
        </Typography>
        <Typography variant='body2' sx={{ color: 'text.secondary', mt: 0.5 }}>
          Masukkan tautan dokumen yang dapat diakses admin. Dokumen bersifat wajib.
        </Typography>
      </div>

      {requirements.map(requirement => (
        <TextField
          key={requirement.kind}
          fullWidth
          label={requirement.label}
          placeholder='https://drive.google.com/...'
          helperText={errors[requirement.kind] || requirement.description}
          error={Boolean(errors[requirement.kind])}
          value={values[requirement.kind] || ''}
          onChange={event => onChange(requirement.kind, event.target.value)}
        />
      ))}
    </div>
  )
}

export default DocumentsStep
