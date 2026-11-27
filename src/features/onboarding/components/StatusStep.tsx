'use client'

import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Chip from '@mui/material/Chip'
import Link from '@mui/material/Link'
import Typography from '@mui/material/Typography'

import { formatDate } from '@/utils/format'

import {
  getDocumentStatusColor,
  getDocumentStatusLabel,
  getOnboardingSummary
} from '../lib'
import type { OnboardingDocument, StatusStepProps } from '../types'

const StatusStep = ({
  application,
  onRefresh,
  onRevise,
  onContinue,
  isRefreshing
}: StatusStepProps) => {
  const summary = getOnboardingSummary(application)
  const documents = application.documents || []

  const details = (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
      <Box>
        <Typography variant='subtitle2' sx={{ fontWeight: 700, mb: 1 }}>
          Ringkasan Pengajuan
        </Typography>
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', sm: '180px 1fr' },
            columnGap: 2,
            rowGap: 1
          }}
        >
          {summary.map(item => (
            <Box key={item.label} sx={{ display: 'contents' }}>
              <Typography variant='body2' sx={{ color: 'text.secondary' }}>
                {item.label}
              </Typography>
              <Typography variant='body2' sx={{ fontWeight: 600 }}>
                {item.value}
              </Typography>
            </Box>
          ))}
        </Box>
      </Box>

      <Box>
        <Typography variant='subtitle2' sx={{ fontWeight: 700, mb: 1 }}>
          Dokumen yang Diajukan
        </Typography>

        {documents.length === 0 ? (
          <Typography variant='body2' sx={{ color: 'text.secondary' }}>
            Tidak ada dokumen yang diwajibkan untuk peran ini.
          </Typography>
        ) : (
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
            {documents.map((document: OnboardingDocument) => {
              const status = document.status || 'PENDING'

              return (
                <Box
                  key={document.kind}
                  sx={{
                    p: 2,
                    border: '1px solid',
                    borderColor: 'divider',
                    borderRadius: '10px'
                  }}
                >
                  <Box
                    sx={{
                      display: 'flex',
                      alignItems: 'flex-start',
                      justifyContent: 'space-between',
                      gap: 2
                    }}
                  >
                    <Box sx={{ minWidth: 0 }}>
                      <Typography variant='body2' sx={{ fontWeight: 700 }}>
                        {document.name}
                      </Typography>
                      {document.url && (
                        <Link
                          href={document.url}
                          target='_blank'
                          rel='noopener noreferrer'
                          variant='caption'
                          underline='hover'
                        >
                          Lihat dokumen
                        </Link>
                      )}
                    </Box>

                    <Chip
                      size='small'
                      label={getDocumentStatusLabel(status)}
                      color={getDocumentStatusColor(status)}
                      sx={{ flexShrink: 0 }}
                    />
                  </Box>

                  {document.review_notes && (
                    <Typography variant='caption' sx={{ color: 'text.secondary', display: 'block', mt: 1 }}>
                      Catatan: {document.review_notes}
                    </Typography>
                  )}

                  {document.reviewed_at && (
                    <Typography variant='caption' sx={{ color: 'text.secondary', display: 'block', mt: 0.5 }}>
                      Direview: {formatDate(document.reviewed_at)}
                    </Typography>
                  )}
                </Box>
              )
            })}
          </Box>
        )}
      </Box>
    </Box>
  )

  if (application.status === 'APPROVED') {
    return (
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
        <Alert severity='success'>Pengajuan Anda telah disetujui.</Alert>
        <Typography variant='body2'>Akses akun Anda sudah aktif.</Typography>
        {details}
        <Button variant='contained' onClick={onContinue} sx={{ alignSelf: 'flex-start', textTransform: 'none' }}>
          Lanjut
        </Button>
      </Box>
    )
  }

  if (application.status === 'NEEDS_REVISION' || application.status === 'REJECTED') {
    return (
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
        <Alert severity={application.status === 'REJECTED' ? 'error' : 'warning'}>
          {application.status === 'REJECTED'
            ? 'Pengajuan Anda ditolak.'
            : 'Pengajuan Anda perlu diperbaiki.'}
        </Alert>

        {application.review_notes && (
          <Box sx={{ p: 2, bgcolor: 'action.hover', borderRadius: '10px' }}>
            <Typography variant='subtitle2' sx={{ fontWeight: 700 }}>
              Catatan Admin
            </Typography>
            <Typography variant='body2' sx={{ color: 'text.secondary', mt: 0.5 }}>
              {application.review_notes}
            </Typography>
          </Box>
        )}

        {details}

        <Button variant='contained' onClick={onRevise} sx={{ alignSelf: 'flex-start', textTransform: 'none' }}>
          Perbaiki Pengajuan
        </Button>
      </Box>
    )
  }

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
      <Alert severity='info'>
        Pengajuan Anda sedang menunggu review admin. Anda tetap dapat menutup dialog ini dan
        melanjutkan nanti.
      </Alert>

      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
        <Typography variant='body2'>
          <strong>Diajukan:</strong> {formatDate(application.submitted_at)}
        </Typography>
        <Typography variant='body2'>
          <strong>Status:</strong> Menunggu review
        </Typography>
      </Box>

      {details}

      <Button
        variant='outlined'
        onClick={onRefresh}
        disabled={isRefreshing}
        sx={{ alignSelf: 'flex-start', textTransform: 'none' }}
      >
        {isRefreshing ? 'Memuat...' : 'Muat Ulang Status'}
      </Button>
    </Box>
  )
}

export default StatusStep
