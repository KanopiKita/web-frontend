'use client'

import React from 'react'
import Snackbar from '@mui/material/Snackbar'
import Alert from '@mui/material/Alert'
import Slide, { SlideProps } from '@mui/material/Slide'
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'

function SlideTransition(props: SlideProps) {
  return <Slide {...props} direction='left' />
}

export interface ToastAlertProps {
  open: boolean
  message: string
  title?: string
  severity?: 'success' | 'error' | 'warning' | 'info'
  autoHideDuration?: number
  onClose: () => void
}

export default function ToastAlert({
  open,
  message,
  title,
  severity = 'success',
  autoHideDuration = 4000,
  onClose
}: ToastAlertProps) {
  const getSeverityConfig = () => {
    switch (severity) {
      case 'success':
        return {
          bg: '#EAF6EF',
          border: '#C3E7D1',
          color: '#13583F',
          iconColor: '#176B4D',
          icon: 'ri-checkbox-circle-fill',
          defaultTitle: 'Berhasil'
        }
      case 'error':
        return {
          bg: '#FDECEC',
          border: '#F7C6C6',
          color: '#A62626',
          iconColor: '#D94B4B',
          icon: 'ri-error-warning-fill',
          defaultTitle: 'Terjadi Kesalahan'
        }
      case 'warning':
        return {
          bg: '#FEF7E8',
          border: '#FCE4B3',
          color: '#9C680C',
          iconColor: '#D99A25',
          icon: 'ri-alert-fill',
          defaultTitle: 'Perhatian'
        }
      case 'info':
      default:
        return {
          bg: '#EAF3FA',
          border: '#C6DFF3',
          color: '#1F568C',
          iconColor: '#3478C0',
          icon: 'ri-information-fill',
          defaultTitle: 'Informasi'
        }
    }
  }

  const config = getSeverityConfig()

  return (
    <Snackbar
      open={open}
      autoHideDuration={autoHideDuration}
      onClose={onClose}
      anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
      TransitionComponent={SlideTransition}
      sx={{
        mt: 8,
        mr: 2,
        zIndex: 9999
      }}
    >
      <Alert
        onClose={onClose}
        severity={severity}
        icon={false}
        sx={{
          minWidth: 320,
          maxWidth: 460,
          bgcolor: config.bg,
          color: config.color,
          border: `1px solid ${config.border}`,
          borderRadius: '12px',
          boxShadow: '0 8px 24px rgba(0, 0, 0, 0.12)',
          backdropFilter: 'blur(8px)',
          p: 2,
          '& .MuiAlert-message': {
            p: 0,
            width: '100%'
          },
          '& .MuiAlert-action': {
            p: 0,
            mr: -0.5,
            alignItems: 'flex-start',
            color: config.color
          }
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1.5 }}>
          <i
            className={config.icon}
            style={{
              fontSize: '1.4rem',
              color: config.iconColor,
              marginTop: '1px',
              flexShrink: 0
            }}
          />
          <Box sx={{ flex: 1 }}>
            <Typography
              variant='subtitle2'
              sx={{
                fontWeight: 700,
                color: config.color,
                lineHeight: 1.3,
                mb: 0.3
              }}
            >
              {title || config.defaultTitle}
            </Typography>
            <Typography
              variant='body2'
              sx={{
                color: config.color,
                lineHeight: 1.4,
                fontSize: '0.82rem',
                opacity: 0.95
              }}
            >
              {message}
            </Typography>
          </Box>
        </Box>
      </Alert>
    </Snackbar>
  )
}
