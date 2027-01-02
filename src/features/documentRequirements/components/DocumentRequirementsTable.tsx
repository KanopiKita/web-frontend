'use client'

import Box from '@mui/material/Box'
import Chip from '@mui/material/Chip'
import IconButton from '@mui/material/IconButton'
import Stack from '@mui/material/Stack'
import Tooltip from '@mui/material/Tooltip'
import Typography from '@mui/material/Typography'

import DataTable from '@/components/ui/DataTable'
import Can from '@/features/access/components/Can'
import { documentTypeLabels } from '@/libs/documents'

import { accountTypeLabel, roleLabel } from '../lib'
import type { DocumentRequirementDto } from '../types'

interface DocumentRequirementsTableProps {
  rows: DocumentRequirementDto[]
  loading: boolean
  error: string | null
  onEdit: (row: DocumentRequirementDto) => void
  onDelete: (row: DocumentRequirementDto) => void
}

export default function DocumentRequirementsTable({
  rows,
  loading,
  error,
  onEdit,
  onDelete
}: DocumentRequirementsTableProps) {
  return (
    <DataTable
      rows={rows}
      loading={loading}
      error={error}
      getRowId={row => row.id}
      emptyMessage='Belum ada persyaratan dokumen yang sesuai.'
      ariaLabel='Daftar persyaratan dokumen onboarding'
      minWidth={1080}
      columns={[
        {
          id: 'name',
          header: 'Nama Persyaratan',
          cell: (row: DocumentRequirementDto) => (
            <Box>
              <Typography variant='body2' sx={{ fontWeight: 700, color: 'text.primary' }}>
                {row.name}
              </Typography>
              {row.description && (
                <Typography variant='caption' sx={{ color: 'text.secondary' }}>
                  {row.description}
                </Typography>
              )}
            </Box>
          )
        },
        {
          id: 'role',
          header: 'Role',
          cell: (row: DocumentRequirementDto) => roleLabel(row.role_code)
        },
        {
          id: 'accountType',
          header: 'Tipe Akun',
          cell: (row: DocumentRequirementDto) => accountTypeLabel(row.account_type)
        },
        {
          id: 'allowedTypes',
          header: 'Tipe File',
          cell: (row: DocumentRequirementDto) => (
            <Stack direction='row' spacing={0.5} flexWrap='wrap' useFlexGap>
              {(row.allowed_types || []).map(type => (
                <Chip
                  key={type}
                  label={documentTypeLabels([type])}
                  size='small'
                  sx={{ height: 22, fontSize: '0.7rem', fontWeight: 600 }}
                />
              ))}
            </Stack>
          )
        },
        {
          id: 'maxSize',
          header: 'Maks. Ukuran',
          cell: (row: DocumentRequirementDto) => `${row.max_size_mb} MB`
        },
        {
          id: 'required',
          header: 'Kewajiban',
          cell: (row: DocumentRequirementDto) =>
            row.is_required ? (
              <Chip
                label='Wajib'
                size='small'
                sx={{ bgcolor: '#E7F3EC', color: '#176B4D', fontWeight: 600 }}
              />
            ) : (
              <Chip
                label='Opsional'
                size='small'
                sx={{ bgcolor: '#F0F0F0', color: 'text.secondary', fontWeight: 600 }}
              />
            )
        },
        {
          id: 'active',
          header: 'Status',
          cell: (row: DocumentRequirementDto) =>
            row.is_active ? (
              <Chip label='Aktif' size='small' color='success' sx={{ fontWeight: 600 }} />
            ) : (
              <Chip label='Nonaktif' size='small' sx={{ fontWeight: 600 }} />
            )
        },
        {
          id: 'actions',
          header: 'Aksi',
          align: 'right',
          cell: (row: DocumentRequirementDto) => (
            <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 0.5 }}>
              <Can permission='onboarding.requirements.update'>
                <Tooltip title='Edit persyaratan'>
                  <IconButton size='small' onClick={() => onEdit(row)}>
                    <i className='ri-edit-line' />
                  </IconButton>
                </Tooltip>
              </Can>
              <Can permission='onboarding.requirements.delete'>
                <Tooltip title='Hapus persyaratan'>
                  <IconButton size='small' color='error' onClick={() => onDelete(row)}>
                    <i className='ri-delete-bin-line' />
                  </IconButton>
                </Tooltip>
              </Can>
            </Box>
          )
        }
      ]}
    />
  )
}
