'use client'

import { useState } from 'react'

import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Chip from '@mui/material/Chip'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogTitle from '@mui/material/DialogTitle'
import Paper from '@mui/material/Paper'
import Typography from '@mui/material/Typography'
import { QRCodeSVG } from 'qrcode.react'

import { formatTunnelTimestamp, isTunnelActive } from '../lib'
import type { MobileTunnelCardProps } from '../types'

type CopyState = 'idle' | 'copied' | 'error'

const MobileTunnelCard = ({ info, isLoading = false }: MobileTunnelCardProps) => {
  const [open, setOpen] = useState(false)
  const [copyState, setCopyState] = useState<CopyState>('idle')

  // Optional card: stay hidden while loading, offline, or when no tunnel has been published.
  if (isLoading || !info || !info.url || !isTunnelActive(info)) return null

  const tunnelUrl = info.url

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(tunnelUrl)
      setCopyState('copied')
      setTimeout(() => setCopyState('idle'), 2000)
    } catch {
      setCopyState('error')
    }
  }

  return (
    <>
      <Paper
        variant='outlined'
        sx={{
          p: 2,
          borderRadius: '12px',
          borderColor: '#BCE6C8',
          bgcolor: '#F5FBF7'
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1, mb: 1 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: '#176B4D' }} />
            <Typography variant='subtitle2' sx={{ fontWeight: 700, color: '#143D2C' }}>
              Kanopi Kita Mobile
            </Typography>
          </Box>
          <Chip
            label='Online'
            size='small'
            sx={{ bgcolor: '#E7F3EC', color: '#14613F', fontWeight: 700 }}
          />
        </Box>

        <Typography variant='body2' sx={{ color: '#4B6559', mb: 1.5 }}>
          Aplikasi mobile sedang berjalan di Expo. Scan QR code untuk mencobanya langsung di Expo Go.
        </Typography>

        <Button
          variant='contained'
          size='small'
          onClick={() => setOpen(true)}
          sx={{
            bgcolor: '#176B4D',
            color: '#ffffff',
            textTransform: 'none',
            fontWeight: 600,
            '&:hover': { bgcolor: '#104D39' }
          }}
        >
          Coba di Mobile
        </Button>

        <Typography variant='caption' sx={{ display: 'block', mt: 1, color: '#66756D' }}>
          Diperbarui {formatTunnelTimestamp(info.updatedAt)}
          {info.branch ? ` • branch ${info.branch}` : ''}
          {info.commit ? ` • ${info.commit.slice(0, 7)}` : ''}
        </Typography>
      </Paper>

      <Dialog
        open={open}
        onClose={() => setOpen(false)}
        maxWidth='xs'
        fullWidth
        aria-labelledby='mobile-tunnel-dialog-title'
      >
        <DialogTitle id='mobile-tunnel-dialog-title' sx={{ fontWeight: 700, color: '#143D2C' }}>
          Coba di Mobile
        </DialogTitle>
        <DialogContent>
          <Typography variant='body2' sx={{ color: '#4B6559', mb: 2 }}>
            Buka aplikasi <strong>Expo Go</strong> di HP, lalu scan QR code berikut untuk membuka
            Kanopi Kita Mobile.
          </Typography>

          <Box
            sx={{
              display: 'flex',
              justifyContent: 'center',
              p: 2,
              borderRadius: '12px',
              bgcolor: '#FFFFFF',
              border: '1px solid #DFE7E0'
            }}
          >
            <QRCodeSVG value={tunnelUrl} size={224} level='M' title='QR Code Expo Tunnel' />
          </Box>

          <Typography variant='caption' sx={{ display: 'block', mt: 2, mb: 0.75, color: '#66756D' }}>
            Atau salin tautan Expo berikut:
          </Typography>
          <Box
            sx={{
              p: 1.25,
              borderRadius: '8px',
              bgcolor: '#F5FBF7',
              border: '1px solid #DFE7E0',
              overflowX: 'auto'
            }}
          >
            <Typography
              variant='body2'
              component='code'
              sx={{ fontFamily: 'monospace', fontSize: '0.8rem', color: '#17251E', whiteSpace: 'nowrap' }}
            >
              {tunnelUrl}
            </Typography>
          </Box>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2, flexWrap: 'wrap', gap: 1 }}>
          <Button
            variant='outlined'
            size='small'
            onClick={() => void handleCopy()}
            sx={{
              borderColor: '#176B4D',
              color: copyState === 'error' ? '#B42318' : '#176B4D',
              textTransform: 'none',
              fontWeight: 600
            }}
          >
            {copyState === 'copied' ? 'Tautan Tersalin' : copyState === 'error' ? 'Gagal Menyalin' : 'Salin Tautan'}
          </Button>
          <Button
            variant='contained'
            size='small'
            href={tunnelUrl}
            sx={{
              bgcolor: '#176B4D',
              color: '#ffffff',
              textTransform: 'none',
              fontWeight: 600,
              '&:hover': { bgcolor: '#104D39' }
            }}
          >
            Buka di Expo Go
          </Button>
          <Button
            size='small'
            onClick={() => setOpen(false)}
            sx={{ color: '#4B6559', textTransform: 'none', fontWeight: 600 }}
          >
            Tutup
          </Button>
        </DialogActions>
      </Dialog>
    </>
  )
}

export default MobileTunnelCard
