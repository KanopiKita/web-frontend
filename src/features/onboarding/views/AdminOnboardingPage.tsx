'use client'

import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Card from '@mui/material/Card'
import MenuItem from '@mui/material/MenuItem'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'

import ToastAlert from '@/components/shared/ToastAlert'
import { PageHeader } from '@/components/ui'

import AdminOnboardingReviewDialog from '../components/AdminOnboardingReviewDialog'
import AdminOnboardingTable from '../components/AdminOnboardingTable'
import { useAdminOnboardingPage } from '../hooks/useAdminOnboardingPage'
import type {
  AdminOnboardingFilter,
  AdminOnboardingRoleFilter
} from '../types'

const ROLE_FILTER_OPTIONS: { value: AdminOnboardingRoleFilter; label: string }[] = [
  { value: 'ALL', label: 'Semua Role' },
  { value: 'AREA_OWNER', label: 'Pengelola Lahan / Kawasan' },
  { value: 'SURVEYOR', label: 'Surveyor' }
]

const STATUS_FILTER_OPTIONS: { value: AdminOnboardingFilter; label: string }[] = [
  { value: 'ALL', label: 'Semua Status' },
  { value: 'PENDING', label: 'Menunggu Review' },
  { value: 'NEEDS_REVISION', label: 'Perlu Revisi' },
  { value: 'APPROVED', label: 'Disetujui' },
  { value: 'REJECTED', label: 'Ditolak' }
]

function SummaryCard({ label, value, accent }: { label: string; value: number; accent: string }) {
  return (
    <Card
      sx={{
        p: 2.25,
        borderRadius: '14px',
        border: '1px solid #DFE7E0',
        borderLeft: `4px solid ${accent}`,
        boxShadow: 'none'
      }}
    >
      <Typography variant='caption' sx={{ color: 'text.secondary', fontWeight: 600 }}>
        {label}
      </Typography>
      <Typography variant='h4' sx={{ fontWeight: 700, color: '#17251E', mt: 0.5, lineHeight: 1.1 }}>
        {value}
      </Typography>
    </Card>
  )
}

const AdminOnboardingPage = () => {
  const {
    rows,
    counts,
    roleFilter,
    statusFilter,
    setRoleFilter,
    setStatusFilter,
    selected,
    openReview,
    closeReview,
    submitReview,
    feedback,
    clearFeedback,
    loading,
    error,
    isFetching,
    isReviewing,
    refetch
  } = useAdminOnboardingPage()

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3, maxWidth: '100%' }}>
      <PageHeader
        title='Pengajuan Pengguna'
        description='Review pengajuan Pengelola Lahan dan Surveyor, verifikasi atau tolak dokumen, lalu tentukan keputusan akhir.'
        actions={
          <Button
            variant='outlined'
            startIcon={<i className='ri-refresh-line' />}
            disabled={isFetching}
            onClick={() => void refetch()}
            sx={{ borderColor: '#176B4D', color: '#176B4D', textTransform: 'none', fontWeight: 600 }}
          >
            {isFetching ? 'Memuat...' : 'Muat Ulang'}
          </Button>
        }
      />

      <ToastAlert
        open={Boolean(feedback)}
        message={feedback?.message || ''}
        severity={feedback?.type || 'info'}
        onClose={clearFeedback}
      />

      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr 1fr', md: 'repeat(5, minmax(0, 1fr))' },
          gap: 2
        }}
      >
        <SummaryCard label='Total Pengajuan' value={counts.ALL} accent='#176B4D' />
        <SummaryCard label='Menunggu Review' value={counts.PENDING} accent='#D99A25' />
        <SummaryCard label='Perlu Revisi' value={counts.NEEDS_REVISION} accent='#3478C0' />
        <SummaryCard label='Disetujui' value={counts.APPROVED} accent='#2E9B63' />
        <SummaryCard label='Ditolak' value={counts.REJECTED} accent='#D94B4B' />
      </Box>

      <Card sx={{ borderRadius: '16px', border: '1px solid #DFE7E0', maxWidth: '100%' }}>
        <Box
          sx={{
            p: 2.5,
            display: 'flex',
            gap: 2,
            flexWrap: 'wrap',
            alignItems: 'center',
            borderBottom: '1px solid',
            borderColor: 'divider'
          }}
        >
          <TextField
            select
            size='small'
            label='Filter Role'
            value={roleFilter}
            onChange={event => setRoleFilter(event.target.value as AdminOnboardingRoleFilter)}
            sx={{ minWidth: 240 }}
          >
            {ROLE_FILTER_OPTIONS.map(option => (
              <MenuItem key={option.value} value={option.value}>
                {option.label}
              </MenuItem>
            ))}
          </TextField>
          <TextField
            select
            size='small'
            label='Filter Status'
            value={statusFilter}
            onChange={event => setStatusFilter(event.target.value as AdminOnboardingFilter)}
            sx={{ minWidth: 220 }}
          >
            {STATUS_FILTER_OPTIONS.map(option => (
              <MenuItem key={option.value} value={option.value}>
                {option.label}
              </MenuItem>
            ))}
          </TextField>
        </Box>

        <Box sx={{ p: 0 }}>
          <AdminOnboardingTable
            rows={rows}
            loading={loading}
            error={error}
            onReview={openReview}
          />
        </Box>
      </Card>

      <AdminOnboardingReviewDialog
        open={Boolean(selected)}
        application={selected}
        isPending={isReviewing}
        onClose={closeReview}
        onSubmit={submitReview}
      />
    </Box>
  )
}

export default AdminOnboardingPage
