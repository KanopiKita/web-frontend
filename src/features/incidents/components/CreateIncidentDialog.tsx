'use client'

import Alert from '@mui/material/Alert'
import MenuItem from '@mui/material/MenuItem'
import TextField from '@mui/material/TextField'

import { FormDialog } from '@/components/ui'

import { SEVERITY_OPTIONS } from '../lib'
import type { CreateIncidentDialogProps } from '../types'

const CreateIncidentDialog = ({
  open,
  onClose,
  form,
  treeOptions,
  treeError,
  onSubmit,
  isPending
}: CreateIncidentDialogProps) => {
  const {
    register,
    formState: { errors }
  } = form

  return (
    <FormDialog
      open={open}
      title='Input Laporan Insiden Pohon'
      onClose={onClose}
      onSubmit={onSubmit}
      submitting={isPending}
      submitLabel='Kirim Laporan Insiden'
      submitColor='error'
    >
      {treeError && <Alert severity='warning'>{treeError}</Alert>}

      <TextField
        select
        fullWidth
        label='Pohon Terdampak'
        disabled={treeOptions.length === 0}
        error={Boolean(errors.treeId)}
        helperText={errors.treeId?.message || (treeOptions.length === 0 ? 'Belum ada pohon tersedia.' : undefined)}
        {...register('treeId')}
      >
        {treeOptions.map(tree => (
          <MenuItem key={tree.id} value={tree.id}>
            {tree.label}
          </MenuItem>
        ))}
      </TextField>

      <TextField
        select
        fullWidth
        label='Tingkat Keparahan'
        error={Boolean(errors.severity)}
        helperText={errors.severity?.message}
        {...register('severity')}
      >
        {SEVERITY_OPTIONS.map(option => (
          <MenuItem key={option.value} value={option.value}>
            {option.label}
          </MenuItem>
        ))}
      </TextField>

      <TextField
        fullWidth
        multiline
        rows={3}
        label='Deskripsi Kondisi & Temuan'
        placeholder='Jelaskan kondisi pohon minimal 5 karakter...'
        error={Boolean(errors.description)}
        helperText={errors.description?.message}
        {...register('description')}
      />
    </FormDialog>
  )
}

export default CreateIncidentDialog
