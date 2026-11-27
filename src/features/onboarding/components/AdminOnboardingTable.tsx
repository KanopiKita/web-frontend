'use client'

import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'

import { DataTable, StatusChip } from '@/components/ui'
import type { DataTableColumn } from '@/components/ui/types'
import { formatDate } from '@/utils/format'

import {
  getAdminApplicationTypeLabel,
  getOnboardingStatusLabel,
  getOnboardingStatusTone,
  ROLE_LABELS
} from '../lib'
import type { AdminOnboardingApplication, OnboardingRole } from '../types'

interface AdminOnboardingTableProps {
  rows: AdminOnboardingApplication[]
  loading?: boolean
  error?: string | null
  onReview: (application: AdminOnboardingApplication) => void
}

const AdminOnboardingTable = ({ rows, loading, error, onReview }: AdminOnboardingTableProps) => {
  const columns: DataTableColumn<AdminOnboardingApplication>[] = [
    {
      id: 'applicant',
      header: 'Pemohon',
      cell: application => (
        <Box>
          <Typography variant='body2' sx={{ fontWeight: 700 }}>
            {application.user.name}
          </Typography>
          <Typography variant='caption' sx={{ color: 'text.secondary' }}>
            {application.user.email}
          </Typography>
        </Box>
      )
    },
    {
      id: 'role',
      header: 'Peran',
      cell: application =>
        ROLE_LABELS[application.requested_role as OnboardingRole] || application.requested_role || '-'
    },
    {
      id: 'type',
      header: 'Jenis',
      cell: application => getAdminApplicationTypeLabel(application)
    },
    {
      id: 'documents',
      header: 'Dokumen',
      cell: application => {
        if (application.documents.length === 0) return 'Tidak ada'

        const verified = application.documents.filter(document => document.status === 'VERIFIED').length
        const rejected = application.documents.filter(document => document.status === 'REJECTED').length

        return `${verified}/${application.documents.length} terverifikasi${rejected ? `, ${rejected} ditolak` : ''}`
      }
    },
    {
      id: 'submitted',
      header: 'Diajukan',
      cell: application => formatDate(application.submitted_at)
    },
    {
      id: 'status',
      header: 'Status',
      cell: application => (
        <StatusChip
          label={getOnboardingStatusLabel(application.status)}
          tone={getOnboardingStatusTone(application.status)}
        />
      )
    },
    {
      id: 'action',
      header: 'Aksi',
      align: 'right',
      cell: application => {
        const reviewable = application.status === 'PENDING' || application.status === 'NEEDS_REVISION'

        return (
          <Button
            size='small'
            variant={reviewable ? 'contained' : 'outlined'}
            onClick={() => onReview(application)}
            sx={{
              textTransform: 'none',
              fontWeight: 600,
              ...(reviewable ? { bgcolor: '#176B4D', '&:hover': { bgcolor: '#104D39' } } : {})
            }}
          >
            {reviewable ? 'Review' : 'Lihat'}
          </Button>
        )
      }
    }
  ]

  return (
    <DataTable
      rows={rows}
      columns={columns}
      getRowId={application => application.id}
      loading={loading}
      error={error}
      emptyMessage='Tidak ada pengajuan pada filter ini.'
      minWidth={980}
      ariaLabel='Daftar pengajuan onboarding'
    />
  )
}

export default AdminOnboardingTable
