import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'

import type { PageHeaderProps } from './types'

const PageHeader = ({ title, description, actions }: PageHeaderProps) => {
  return (
    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 2 }}>
      <Box sx={{ flex: '1 1 300px', minWidth: 0 }}>
        <Typography variant='h5' sx={{ fontWeight: 700, color: 'text.primary' }}>
          {title}
        </Typography>
        {description && (
          <Typography variant='body2' sx={{ color: 'text.secondary' }}>
            {description}
          </Typography>
        )}
      </Box>

      {actions && (
        <Box
          sx={{
            display: 'flex',
            gap: 2,
            flexWrap: 'wrap',
            alignItems: 'center',
            '& .MuiButton-contained, & .MuiButton-outlined': {
              height: 48,
              minHeight: 48,
              borderRadius: '10px',
              fontSize: '0.9375rem',
              fontWeight: 600,
              lineHeight: 1.2,
              textTransform: 'none'
            }
          }}
        >
          {actions}
        </Box>
      )}
    </Box>
  )
}

export default PageHeader
