import Box from '@mui/material/Box'
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import CardHeader from '@mui/material/CardHeader'
import Chip from '@mui/material/Chip'
import Typography from '@mui/material/Typography'

import { getAuditStatusPalette } from '../lib'
import type { ActivityTimelineProps } from '../types'

const ActivityTimeline = ({ events }: ActivityTimelineProps) => {
  return (
    <Card sx={{ borderRadius: '16px', border: '1px solid #DFE7E0', height: '100%' }}>
      <CardHeader
        title={<Typography variant='h6' sx={{ fontWeight: 700 }}>Vertical Activity Timeline</Typography>}
      />
      <CardContent sx={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
        {events.map((event, index) => {
          const palette = getAuditStatusPalette(event.status)
          const isLast = index === events.length - 1

          return (
            <Box
              key={event.id}
              sx={{ display: 'flex', gap: 2.5, position: 'relative', pb: isLast ? 0 : 3.5 }}
            >
              {/* Vertical line and status dot */}
              <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                <Box
                  sx={{
                    width: 14,
                    height: 14,
                    borderRadius: '50%',
                    bgcolor: palette.dot,
                    border: '3px solid #E7F3EC',
                    zIndex: 1,
                    mt: 0.5
                  }}
                />
                {!isLast && <Box sx={{ width: 2, flex: 1, bgcolor: '#DFE7E0', mt: 0.5 }} />}
              </Box>

              <Box sx={{ flex: 1 }}>
                <Box
                  sx={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    mb: 0.5
                  }}
                >
                  <Chip
                    label={event.module}
                    size='small'
                    sx={{
                      height: 20,
                      fontSize: '0.65rem',
                      bgcolor: '#E7F3EC',
                      color: '#176B4D',
                      fontWeight: 700
                    }}
                  />
                  <Typography variant='caption' sx={{ color: 'text.secondary' }}>
                    {event.timestamp}
                  </Typography>
                </Box>
                <Typography variant='body2' sx={{ fontWeight: 700, color: 'text.primary' }}>
                  {event.action}
                </Typography>
                <Typography
                  variant='caption'
                  sx={{ color: 'text.secondary', display: 'block', mt: 0.25 }}
                >
                  Oleh: <strong>{event.actor}</strong> ({event.role}) • Target: {event.target}
                </Typography>
              </Box>
            </Box>
          )
        })}
      </CardContent>
    </Card>
  )
}

export default ActivityTimeline
