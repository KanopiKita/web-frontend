import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Chip from '@mui/material/Chip'
import Typography from '@mui/material/Typography'

import type { CalendarHeaderProps } from '../types'

const CalendarHeader = ({
  activeCount,
  canCreate,
  roleLabel,
  roleColor,
  roleBgColor,
  onCreate,
  onExport
}: CalendarHeaderProps) => {
  return (
    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 2 }}>
      <Box sx={{ flex: '1 1 300px', minWidth: 0 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <Typography variant='h5' sx={{ fontWeight: 700, color: 'text.primary' }}>
            Jadwal Penugasan & Monitoring Berkala
          </Typography>
          <Chip label={`${activeCount} Penugasan Aktif`} size='small' color='success' sx={{ fontWeight: 600 }} />
        </Box>
        <Typography variant='body2' sx={{ color: 'text.secondary', mt: 0.5 }}>
          Pengaturan jadwal pemantauan pohon teradopsi dan penugasan surveyor lapangan.
        </Typography>
      </Box>
      <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
        <Button
          variant='outlined'
          startIcon={<i className='ri-download-2-line' />}
          onClick={onExport}
          sx={{ borderColor: '#176B4D', color: '#176B4D', textTransform: 'none', fontWeight: 600 }}
        >
          Ekspor Jadwal (CSV)
        </Button>
        {canCreate ? (
          <Button
            variant='contained'
            startIcon={<i className='ri-calendar-event-line' />}
            onClick={onCreate}
            sx={{ bgcolor: '#176B4D', textTransform: 'none', fontWeight: 600, '&:hover': { bgcolor: '#104D39' } }}
          >
            Buat Jadwal Penugasan
          </Button>
        ) : (
          <Chip
            label={`Penugasan Lapangan (${roleLabel})`}
            sx={{ bgcolor: roleBgColor, color: roleColor, fontWeight: 700 }}
          />
        )}
      </Box>
    </Box>
  )
}

export default CalendarHeader
