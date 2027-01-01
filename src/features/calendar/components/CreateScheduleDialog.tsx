import Alert from '@mui/material/Alert'
import Button from '@mui/material/Button'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogTitle from '@mui/material/DialogTitle'
import MenuItem from '@mui/material/MenuItem'
import TextField from '@mui/material/TextField'

import { Controller } from 'react-hook-form'

import { PRIORITY_OPTIONS, TASK_TYPE_OPTIONS } from '../lib'
import type { CreateScheduleDialogProps } from '../types'

const CreateScheduleDialog = ({
  open,
  onClose,
  form,
  areaOptions,
  surveyorOptions,
  templateOptions,
  targetTreeOptions,
  surveyorHint,
  onSubmit,
  isPending
}: CreateScheduleDialogProps) => {
  const {
    register,
    control,
    watch,
    formState: { errors }
  } = form
  const taskType = watch('taskType')

  return (
    <Dialog open={open} onClose={onClose} maxWidth='sm' fullWidth>
      <form onSubmit={onSubmit}>
        <DialogTitle sx={{ fontWeight: 700, color: 'text.primary' }}>
          Buat Jadwal Penugasan Surveyor Baru
        </DialogTitle>
        <DialogContent dividers sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
          <TextField
            select
            fullWidth
            label='Jenis Tugas Lapangan'
            error={Boolean(errors.taskType)}
            helperText={errors.taskType?.message}
            {...register('taskType')}
          >
            {TASK_TYPE_OPTIONS.map(option => (
              <MenuItem key={option.value} value={option.value}>
                {option.label}
              </MenuItem>
            ))}
          </TextField>

          <TextField
            select
            fullWidth
            label='Kawasan Konservasi'
            error={Boolean(errors.areaId)}
            helperText={errors.areaId?.message}
            {...register('areaId')}
          >
            {areaOptions.map(area => (
              <MenuItem key={area.id} value={area.id}>
                {area.name}
              </MenuItem>
            ))}
          </TextField>

          <TextField
            select
            fullWidth
            label='Petugas Surveyor'
            error={Boolean(errors.assigneeId)}
            helperText={errors.assigneeId?.message}
            {...register('assigneeId')}
          >
            {surveyorOptions.map(surveyor => (
              <MenuItem key={surveyor.id} value={surveyor.id}>
                {surveyor.name} ({surveyor.email})
              </MenuItem>
            ))}
          </TextField>

          {surveyorHint && <Alert severity='info'>{surveyorHint}</Alert>}

          <Controller
            name='templateId'
            control={control}
            render={({ field }) => (
              <TextField
                {...field}
                select
                fullWidth
                label='Template Formulir (opsional)'
                helperText='Kosongkan untuk otomatis memakai versi PUBLISHED terbaru untuk tipe tugas ini.'
              >
                <MenuItem value=''>Otomatis — versi PUBLISHED terbaru</MenuItem>
                {templateOptions.map(template => (
                  <MenuItem key={template.id} value={template.id}>
                    {template.taskType} v{template.version}
                  </MenuItem>
                ))}
              </TextField>
            )}
          />

          <Controller
            name='targetTreeId'
            control={control}
            render={({ field }) => (
              <TextField
                {...field}
                select
                fullWidth
                label='Target Pohon (opsional)'
                helperText={
                  taskType === 'tree_registration'
                    ? 'Registrasi pohon baru umumnya tidak membutuhkan target pohon.'
                    : 'Pilih pohon di kawasan terpilih bila tugas ini menargetkan pohon tertentu.'
                }
              >
                <MenuItem value=''>Tanpa target pohon spesifik</MenuItem>
                {targetTreeOptions.map(tree => (
                  <MenuItem key={tree.id} value={tree.id}>
                    {tree.treeCode}
                    {tree.species ? ` — ${tree.species}` : ''}
                  </MenuItem>
                ))}
              </TextField>
            )}
          />

          <TextField
            select
            fullWidth
            label='Tingkat Prioritas'
            error={Boolean(errors.priority)}
            helperText={errors.priority?.message}
            {...register('priority')}
          >
            {PRIORITY_OPTIONS.map(option => (
              <MenuItem key={option.value} value={option.value}>
                {option.label}
              </MenuItem>
            ))}
          </TextField>

          <TextField
            fullWidth
            type='date'
            label='Tenggat Waktu (Due Date)'
            error={Boolean(errors.dueDate)}
            helperText={errors.dueDate?.message}
            slotProps={{ inputLabel: { shrink: true } }}
            {...register('dueDate')}
          />
        </DialogContent>
        <DialogActions sx={{ p: 3 }}>
          <Button onClick={onClose} sx={{ textTransform: 'none', color: 'text.secondary' }}>
            Batal
          </Button>
          <Button
            type='submit'
            variant='contained'
            disabled={isPending}
            sx={{
              bgcolor: '#176B4D',
              color: '#ffffff',
              textTransform: 'none',
              fontWeight: 600,
              '&:hover': { bgcolor: '#104D39' }
            }}
          >
            {isPending ? 'Menyimpan...' : 'Simpan & Tugaskan'}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  )
}

export default CreateScheduleDialog
