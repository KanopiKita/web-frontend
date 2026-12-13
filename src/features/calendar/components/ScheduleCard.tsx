import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Chip from '@mui/material/Chip'
import Typography from '@mui/material/Typography'

import type { ScheduleCardProps } from '../types'

const ScheduleCard = ({ item, onOpenDetail }: ScheduleCardProps) => {
  return (
    <Card sx={{ borderRadius: '16px', border: '1px solid #DFE7E0', height: '100%', maxWidth: '100%' }}>
      <CardContent sx={{ p: 4, display: 'flex', flexDirection: 'column', height: '100%' }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
          <Chip
            label={`Tenggat: ${item.date}`}
            size='small'
            sx={{ bgcolor: '#E7F3EC', color: '#176B4D', fontWeight: 700 }}
          />
          <Typography variant='caption' sx={{ color: '#176B4D', fontWeight: 700 }}>
            {item.code}
          </Typography>
        </Box>
        <Typography variant='h6' sx={{ fontWeight: 700, color: 'text.primary', mb: 1.5 }}>
          {item.title}
        </Typography>
        <Typography variant='body2' sx={{ color: 'text.secondary', mb: 0.5 }}>
          Lokasi: <strong>{item.area}</strong>
        </Typography>
        <Typography variant='body2' sx={{ color: 'text.secondary', mb: 0.5 }}>
          Petugas: <strong>{item.surveyor}</strong>
        </Typography>
        <Typography variant='body2' sx={{ color: 'text.secondary', mb: 2 }}>
          Status: <strong>{item.status}</strong> ({item.submissionsCount} Laporan Masuk)
        </Typography>
        <Box
          sx={{
            mt: 'auto',
            pt: 2,
            borderTop: '1px solid #F0F0F0',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center'
          }}
        >
          <Chip
            label={`Prioritas: ${item.priority}`}
            size='small'
            sx={{
              bgcolor: item.priority === 'URGENT' || item.priority === 'HIGH' ? '#FDECEC' : '#F0F0F0',
              color: item.priority === 'URGENT' || item.priority === 'HIGH' ? '#D94B4B' : '#66756D',
              fontWeight: 600
            }}
          />
          <Button
            size='small'
            onClick={() => onOpenDetail(item)}
            sx={{ textTransform: 'none', color: '#176B4D', fontWeight: 600 }}
          >
            Detail Tugas
          </Button>
        </Box>
      </CardContent>
    </Card>
  )
}

export default ScheduleCard
