import Button from '@mui/material/Button'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogTitle from '@mui/material/DialogTitle'
import MenuItem from '@mui/material/MenuItem'
import TextField from '@mui/material/TextField'

import { PRIORITY_OPTIONS, TASK_TYPE_OPTIONS } from '../lib'
import type { CreateScheduleDialogProps } from '../types'

const CreateScheduleDialog = ({
  open,
  onClose,
  form,
  areaOptions,
  surveyorOptions,
  onSubmit,
  isPending
}: CreateScheduleDialogProps) => {
  const {
    register,
    formState: { errors }
  } = form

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
