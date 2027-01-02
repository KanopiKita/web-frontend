'use client'

import { useState } from 'react'

import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Chip from '@mui/material/Chip'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogTitle from '@mui/material/DialogTitle'
import Link from '@mui/material/Link'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'

import { StatusChip } from '@/components/ui'
import { formatDate } from '@/utils/format'

import {
  getAdminApplicationTypeLabel,
  getDocumentStatusColor,
  getDocumentStatusLabel,
  getOnboardingStatusLabel,
  getOnboardingStatusTone,
  getOnboardingSummary,
  ROLE_LABELS
} from '../lib'
import type {
  AdminOnboardingApplication,
  AdminOnboardingReviewDialogProps,
  OnboardingDocumentDecision,
  OnboardingDocumentStatus,
  OnboardingRole,
  ReviewOnboardingInput
} from '../types'

type DocumentDecision = OnboardingDocumentStatus

interface ReviewDialogBodyProps {
  application: AdminOnboardingApplication
  isPending: boolean
  onClose: () => void
  onSubmit: (input: ReviewOnboardingInput) => void
}

const ReviewDialogBody = ({ application, isPending, onClose, onSubmit }: ReviewDialogBodyProps) => {
  const [decisions, setDecisions] = useState<Record<string, DocumentDecision>>(() =>
    Object.fromEntries(application.documents.map(document => [document.kind, document.status]))
  )

  const [documentNotes, setDocumentNotes] = useState<Record<string, string>>(() =>
    Object.fromEntries(
      application.documents.map(document => [document.kind, document.review_notes || ''])
    )
  )

  const [overallNotes, setOverallNotes] = useState(application.review_notes || '')
  const [error, setError] = useState<string | null>(null)

  const reviewable = application.status === 'PENDING' || application.status === 'NEEDS_REVISION'
  const summary = getOnboardingSummary(application)
  const rejectedCount = Object.values(decisions).filter(value => value === 'REJECTED').length
  const verifiedCount = Object.values(decisions).filter(value => value === 'VERIFIED').length

  const setDocumentDecision = (kind: string, decision: DocumentDecision) => {
    setDecisions(current => ({ ...current, [kind]: decision }))
    setError(null)
  }

  const decidedDocuments = (): OnboardingDocumentDecision[] => {
    const result: OnboardingDocumentDecision[] = []

    application.documents.forEach(document => {
      const decision = decisions[document.kind]

      if (decision === 'VERIFIED' || decision === 'REJECTED') {
        result.push({
          kind: document.kind,
          decision,
          notes: documentNotes[document.kind]?.trim() || undefined
        })
      }
    })

    return result
  }

  const approveDocuments = (): OnboardingDocumentDecision[] =>
    application.documents.map(document => ({
      kind: document.kind,
      decision:
        decisions[document.kind] === 'REJECTED'
          ? ('REJECTED' as const)
          : ('VERIFIED' as const),
      notes: documentNotes[document.kind]?.trim() || undefined
    }))

  const submit = (decision: ReviewOnboardingInput['decision']) => {
    setError(null)

    if (decision === 'APPROVED') {
      if (rejectedCount > 0) {
        setError('Dokumen yang ditolak harus diperbaiki sebelum pengajuan dapat disetujui.')

        return
      }

      onSubmit({
        decision,
        notes: overallNotes.trim() || undefined,
        documents: approveDocuments()
      })

      return
    }

    if (!overallNotes.trim()) {
      setError('Catatan wajib diisi untuk meminta revisi atau menolak pengajuan.')

      return
    }

    onSubmit({
      decision,
      notes: overallNotes.trim(),
      documents: decidedDocuments()
    })
  }

  return (
    <>
      <DialogTitle component='div' sx={{ pr: 6 }}>
        <Typography variant='h6' component='span' sx={{ fontWeight: 700, display: 'block' }}>
          Review Pengajuan Onboarding
        </Typography>
        <Typography variant='body2' sx={{ color: 'text.secondary', mt: 0.5 }}>
          {application.user.name} · {application.user.email}
        </Typography>
      </DialogTitle>

      <DialogContent dividers sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
        {!reviewable && (
          <Alert severity='info'>
            Pengajuan ini sudah diproses. Data dan status dokumen hanya dapat dilihat.
          </Alert>
        )}

        <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap', alignItems: 'center' }}>
          <StatusChip
            label={getOnboardingStatusLabel(application.status)}
            tone={getOnboardingStatusTone(application.status)}
          />
          <Chip
            size='small'
            label={ROLE_LABELS[application.requested_role as OnboardingRole] || application.requested_role}
            variant='outlined'
          />
          <Chip size='small' label={getAdminApplicationTypeLabel(application)} variant='outlined' />
          <Typography variant='caption' sx={{ color: 'text.secondary' }}>
            Diajukan {formatDate(application.submitted_at)}
          </Typography>
        </Box>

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
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 2,
              mb: 1
            }}
          >
            <Typography variant='subtitle2' sx={{ fontWeight: 700 }}>
              Verifikasi Dokumen
            </Typography>
            <Typography variant='caption' sx={{ color: 'text.secondary' }}>
              {verifiedCount} terverifikasi · {rejectedCount} ditolak
            </Typography>
          </Box>

          {application.documents.length === 0 ? (
            <Typography variant='body2' sx={{ color: 'text.secondary' }}>
              Tidak ada dokumen yang diwajibkan untuk peran ini.
            </Typography>
          ) : (
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
              {application.documents.map(document => {
                const decision = decisions[document.kind] || 'PENDING'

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
                        justifyContent: 'space-between',
                        alignItems: 'flex-start',
                        gap: 2,
                        flexWrap: 'wrap'
                      }}
                    >
                      <Box sx={{ minWidth: 0 }}>
                        <Typography variant='body2' sx={{ fontWeight: 700 }}>
                          {document.requirement_label || document.name}
                        </Typography>
                        {document.requirement_label && document.name !== document.requirement_label && (
                          <Typography
                            variant='caption'
                            sx={{ color: 'text.secondary', display: 'block' }}
                          >
                            {document.name}
                          </Typography>
                        )}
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

                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
                        <Chip
                          size='small'
                          label={getDocumentStatusLabel(decision)}
                          color={getDocumentStatusColor(decision)}
                        />

                        {reviewable && (
                          <>
                            <Button
                              size='small'
                              variant={decision === 'VERIFIED' ? 'contained' : 'outlined'}
                              color='success'
                              onClick={() => setDocumentDecision(document.kind, 'VERIFIED')}
                              sx={{ textTransform: 'none' }}
                            >
                              Verifikasi
                            </Button>
                            <Button
                              size='small'
                              variant={decision === 'REJECTED' ? 'contained' : 'outlined'}
                              color='error'
                              onClick={() => setDocumentDecision(document.kind, 'REJECTED')}
                              sx={{ textTransform: 'none' }}
                            >
                              Tolak
                            </Button>
                          </>
                        )}
                      </Box>
                    </Box>

                    {decision === 'REJECTED' && reviewable && (
                      <TextField
                        fullWidth
                        size='small'
                        label='Catatan penolakan dokumen'
                        value={documentNotes[document.kind] || ''}
                        onChange={event =>
                          setDocumentNotes(current => ({
                            ...current,
                            [document.kind]: event.target.value
                          }))
                        }
                        sx={{ mt: 1.5 }}
                      />
                    )}

                    {!reviewable && document.review_notes && (
                      <Typography
                        variant='caption'
                        sx={{ color: 'text.secondary', display: 'block', mt: 1 }}
                      >
                        Catatan: {document.review_notes}
                      </Typography>
                    )}
                  </Box>
                )
              })}
            </Box>
          )}
        </Box>

        {reviewable && (
          <TextField
            fullWidth
            multiline
            minRows={3}
            label='Catatan untuk pemohon'
            helperText='Wajib diisi jika meminta revisi atau menolak pengajuan.'
            value={overallNotes}
            onChange={event => setOverallNotes(event.target.value)}
          />
        )}

        {error && <Alert severity='error'>{error}</Alert>}

        {!reviewable && application.review_notes && (
          <Box sx={{ p: 2, bgcolor: 'action.hover', borderRadius: '10px' }}>
            <Typography variant='subtitle2' sx={{ fontWeight: 700 }}>
              Catatan Admin
            </Typography>
            <Typography variant='body2' sx={{ color: 'text.secondary', mt: 0.5 }}>
              {application.review_notes}
            </Typography>
          </Box>
        )}
      </DialogContent>

      <DialogActions sx={{ p: 2.5, gap: 1, flexWrap: 'wrap' }}>
        <Button onClick={onClose} sx={{ textTransform: 'none', color: 'text.secondary' }}>
          Tutup
        </Button>

        {reviewable && (
          <>
            <Button
              variant='outlined'
              color='error'
              disabled={isPending}
              onClick={() => submit('REJECTED')}
              sx={{ textTransform: 'none', fontWeight: 600 }}
            >
              Tolak Pengajuan
            </Button>
            <Button
              variant='outlined'
              color='warning'
              disabled={isPending}
              onClick={() => submit('NEEDS_REVISION')}
              sx={{ textTransform: 'none', fontWeight: 600 }}
            >
              Minta Revisi
            </Button>
            <Button
              variant='contained'
              disabled={isPending}
              onClick={() => submit('APPROVED')}
              sx={{
                bgcolor: '#176B4D',
                textTransform: 'none',
                fontWeight: 600,
                '&:hover': { bgcolor: '#104D39' }
              }}
            >
              {isPending ? 'Memproses...' : 'Setujui Pengajuan'}
            </Button>
          </>
        )}
      </DialogActions>
    </>
  )
}

const AdminOnboardingReviewDialog = ({
  open,
  application,
  isPending,
  onClose,
  onSubmit
}: AdminOnboardingReviewDialogProps) => {
  return (
    <Dialog open={open && Boolean(application)} onClose={onClose} fullWidth maxWidth='md'>
      {application && (
        <ReviewDialogBody
          key={application.id}
          application={application}
          isPending={isPending}
          onClose={onClose}
          onSubmit={onSubmit}
        />
      )}
    </Dialog>
  )
}

export default AdminOnboardingReviewDialog
