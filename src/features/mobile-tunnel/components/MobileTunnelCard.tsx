'use client'

import { useState } from 'react'

import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Chip from '@mui/material/Chip'
import Paper from '@mui/material/Paper'
import Typography from '@mui/material/Typography'

import { formatTunnelTimestamp, isTunnelActive } from '../lib'
import type { MobileTunnelCardProps } from '../types'

type CopyState = 'idle' | 'copied' | 'error'

const MobileTunnelCard = ({ info, isLoading = false }: MobileTunnelCardProps) => {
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
            Expo Tunnel Mobile Aktif
          </Typography>
        </Box>
        <Chip
          label='Online'
          size='small'
          sx={{ bgcolor: '#E7F3EC', color: '#14613F', fontWeight: 700 }}
        />
      </Box>

      <Typography variant='body2' sx={{ color: '#4B6559', mb: 1.5 }}>
        Buka aplikasi Kanopi Kita di Expo Go melalui tautan tunnel berikut.
      </Typography>

      <Box
        sx={{
          p: 1.25,
          borderRadius: '8px',
          bgcolor: '#FFFFFF',
          border: '1px solid #DFE7E0',
          mb: 1.5,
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

      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, alignItems: 'center' }}>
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
        {info.workflowRunUrl && (
          <Button
            variant='text'
            size='small'
            href={info.workflowRunUrl}
            target='_blank'
            rel='noopener noreferrer'
            sx={{ color: '#176B4D', textTransform: 'none', fontWeight: 600 }}
          >
            Lihat Workflow
          </Button>
        )}
      </Box>

      <Typography variant='caption' sx={{ display: 'block', mt: 1, color: '#66756D' }}>
        Diperbarui {formatTunnelTimestamp(info.updatedAt)}
        {info.branch ? ` • branch ${info.branch}` : ''}
        {info.commit ? ` • ${info.commit.slice(0, 7)}` : ''}
      </Typography>
    </Paper>
  )
}

export default MobileTunnelCard
