'use client'

import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Card from '@mui/material/Card'
import Tab from '@mui/material/Tab'
import Tabs from '@mui/material/Tabs'

import ToastAlert from '@/components/shared/ToastAlert'
import { PageHeader } from '@/components/ui'

import AdminOnboardingReviewDialog from '../components/AdminOnboardingReviewDialog'
import AdminOnboardingTable from '../components/AdminOnboardingTable'
import { useAdminOnboardingPage } from '../hooks/useAdminOnboardingPage'
import type {
  AdminOnboardingFilter,
  AdminOnboardingRoleFilter
} from '../types'

const STATUS_FILTERS: AdminOnboardingFilter[] = [
  'PENDING',
  'NEEDS_REVISION',
  'APPROVED',
  'REJECTED',
  'ALL'
]

const STATUS_FILTER_LABELS: Record<AdminOnboardingFilter, string> = {
  PENDING: 'Menunggu Review',
  NEEDS_REVISION: 'Perlu Revisi',
  APPROVED: 'Disetujui',
  REJECTED: 'Ditolak',
  ALL: 'Semua'
}

const ROLE_FILTERS: AdminOnboardingRoleFilter[] = [
  'ALL',
  'AREA_OWNER',
  'ADOPTER',
  'SURVEYOR'
]

const ROLE_FILTER_LABELS: Record<AdminOnboardingRoleFilter, string> = {
  ALL: 'Semua Peran',
  AREA_OWNER: 'Pengelola Lahan',
  ADOPTER: 'Adopter',
  SURVEYOR: 'Surveyor'
}

const AdminOnboardingPage = ({
  initialRoleFilter = 'ALL'
}: {
  initialRoleFilter?: AdminOnboardingRoleFilter
}) => {
  const {
    rows,
    counts,
    roleCounts,
    roleFilter,
    setRoleFilter,
    filter,
    setFilter,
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
  } = useAdminOnboardingPage(initialRoleFilter)

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 6, maxWidth: '100%' }}>
      <PageHeader
        title='Verifikasi'
        description='Review pengajuan akun, verifikasi atau tolak dokumen, lalu tentukan keputusan akhir.'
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

      <Card sx={{ borderRadius: '16px', border: '1px solid #DFE7E0', maxWidth: '100%' }}>
        <Tabs
          value={roleFilter}
          onChange={(_event, value: AdminOnboardingRoleFilter) => setRoleFilter(value)}
          variant='scrollable'
          allowScrollButtonsMobile
          sx={{ px: 2, borderBottom: '1px solid', borderColor: 'divider' }}
        >
          {ROLE_FILTERS.map(item => (
            <Tab
              key={item}
              value={item}
              label={`${ROLE_FILTER_LABELS[item]} (${roleCounts[item]})`}
              sx={{ textTransform: 'none', fontWeight: 600 }}
            />
          ))}
        </Tabs>

        <Tabs
          value={filter}
          onChange={(_event, value: AdminOnboardingFilter) => setFilter(value)}
          variant='scrollable'
          allowScrollButtonsMobile
          sx={{ px: 2, borderBottom: '1px solid', borderColor: 'divider' }}
        >
          {STATUS_FILTERS.map(item => (
            <Tab
              key={item}
              value={item}
              label={`${STATUS_FILTER_LABELS[item]} (${counts[item]})`}
              sx={{ textTransform: 'none', fontWeight: 600 }}
            />
          ))}
        </Tabs>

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
