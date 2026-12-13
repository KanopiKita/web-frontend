'use client'

import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Chip from '@mui/material/Chip'
import Typography from '@mui/material/Typography'

import DataTable from '@/components/ui/DataTable'
import type { DataTableColumn } from '@/components/ui'

import type { OrganizationDto, OrganizationsTableProps } from '../types'

export default function OrganizationsTable({
  rows,
  loading,
  error,
  onEdit,
  onManageMembers,
  onVerify
}: OrganizationsTableProps) {
  const columns: DataTableColumn<OrganizationDto>[] = [
    {
      id: 'name',
      header: 'Nama Organisasi / Lembaga',
      cell: organization => (
        <Box>
          <Typography variant='body2' sx={{ fontWeight: 700, color: 'text.primary' }}>
            {organization.name}
          </Typography>
          <Typography variant='caption' sx={{ color: '#176B4D' }}>
            ID: {organization.id}
          </Typography>
        </Box>
      )
    },
    {
      id: 'type',
      header: 'Tipe Entitas',
      cell: organization => (
        <Chip
          label={organization.type}
          size='small'
          sx={{ bgcolor: '#E8F2FA', color: '#3478C0', fontWeight: 700 }}
        />
      )
    },
    {
      id: 'contact',
      header: 'Kontak Resmi',
      cell: organization => (
        <Box>
          <Typography variant='body2'>{organization.contact?.email || '-'}</Typography>
          <Typography variant='caption' sx={{ color: 'text.secondary' }}>
            {organization.contact?.phone || '-'}
          </Typography>
        </Box>
      )
    },
    {
      id: 'verification',
      header: 'Status Verifikasi',
      cell: organization =>
        organization.verifyStatus === 'VERIFIED' ? (
          <Chip
            label='VERIFIED'
            size='small'
            sx={{ bgcolor: '#E7F3EC', color: '#21865B', fontWeight: 700 }}
          />
        ) : (
          <Chip
            label={organization.verifyStatus || 'PENDING'}
            size='small'
            sx={{ bgcolor: '#FEF6E6', color: '#D99A25', fontWeight: 700 }}
          />
        )
    },
    {
      id: 'actions',
      header: 'Aksi Verifikasi',
      align: 'right',
      cell: organization => (
        <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 1, alignItems: 'center' }}>
          <Button
            size='small'
            variant='outlined'
            onClick={() => onEdit(organization)}
            sx={{ borderColor: '#21865B', color: '#21865B', textTransform: 'none', fontWeight: 600 }}
          >
            Edit
          </Button>
          <Button
            size='small'
            variant='outlined'
            onClick={() => onManageMembers(organization)}
            sx={{ borderColor: '#3478C0', color: '#3478C0', textTransform: 'none', fontWeight: 600 }}
          >
            Anggota
          </Button>
          {organization.verifyStatus !== 'VERIFIED' ? (
            <Button
              size='small'
              variant='contained'
              onClick={() => onVerify(organization)}
              sx={{ bgcolor: '#176B4D', color: '#ffffff', fontWeight: 600 }}
            >
              Verifikasi
            </Button>
          ) : (
            <Chip label='Terverifikasi' size='small' variant='outlined' color='success' />
          )}
        </Box>
      )
    }
  ]

  return (
    <DataTable
      rows={rows}
      columns={columns}
      getRowId={organization => organization.id}
      loading={loading}
      error={error}
      emptyMessage='Belum ada organisasi yang terdaftar.'
      ariaLabel='Daftar organisasi terdaftar'
      minWidth={700}
    />
  )
}
