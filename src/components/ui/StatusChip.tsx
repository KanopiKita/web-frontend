import Chip from '@mui/material/Chip'

import type { StatusChipProps, StatusTone } from './types'

const TONES: Record<StatusTone, { bgcolor: string; color: string }> = {
  success: { bgcolor: '#E7F3EC', color: '#21865B' },
  warning: { bgcolor: '#FEF6E6', color: '#D99A25' },
  error: { bgcolor: '#FDECEC', color: '#D94B4B' },
  info: { bgcolor: '#E8F2FA', color: '#3478C0' },
  neutral: { bgcolor: '#F0F0F0', color: 'text.secondary' }
}

const StatusChip = ({ label, tone = 'neutral' }: StatusChipProps) => {
  return (
    <Chip
      label={label}
      size='small'
      sx={{ ...TONES[tone], fontWeight: 600 }}
    />
  )
}

export default StatusChip
