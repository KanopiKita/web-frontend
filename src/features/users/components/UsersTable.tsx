'use client'

import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'

import { DataTable, StatusChip } from '@/components/ui'
import type { DataTableColumn } from '@/components/ui'

import {
  getRoleMeta,
  getVerificationLabel,
  getVerificationTone
} from '../lib'
import type { UserRow, UsersTableProps } from '../types'

const UsersTable = ({ rows, loading, error, onEdit, onManage, onDelete }: UsersTableProps) => {
  const columns: DataTableColumn<UserRow>[] = [
    {
      id: 'name',
      header: 'Nama Pengguna',
      cell: row => (
        <Box>
          <Typography variant='body2' sx={{ fontWeight: 700, color: 'text.primary' }}>
            {row.name}
          </Typography>
          <Typography variant='caption' sx={{ color: '#176B4D', fontWeight: 600 }}>
            {row.code}
          </Typography>
        </Box>
      )
    },
    {
      id: 'email',
      header: 'Email',
      cell: row => <Typography variant='body2'>{row.email}</Typography>
    },
    {
      id: 'role',
      header: 'Peran',
      cell: row => {
        const role = getRoleMeta(row.role)

        return <StatusChip label={role.label} tone={role.tone} />
      }
    },
    {
      id: 'organization',
      header: 'Organisasi',
      cell: row => <Typography variant='body2'>{row.organization}</Typography>
    },
    {
      id: 'verification',
      header: 'Status Verifikasi',
      cell: row => (
        <StatusChip
          label={getVerificationLabel(row.verificationStatus)}
          tone={getVerificationTone(row.verificationStatus)}
        />
      )
    },
    {
      id: 'actions',
      header: 'Aksi',
      align: 'right',
      cell: row => (
        <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 1 }}>
          <Button
            variant='outlined'
            size='small'
            onClick={() => onEdit(row)}
            sx={{ borderColor: '#21865B', color: '#21865B', textTransform: 'none', fontWeight: 600 }}
          >
            Edit
          </Button>
          <Button
            variant='outlined'
            size='small'
            onClick={() => onManage(row)}
            sx={{ borderColor: '#176B4D', color: '#176B4D', textTransform: 'none', fontWeight: 600 }}
          >
            Kelola Izin
          </Button>
          <Button
            variant='outlined'
            color='error'
            size='small'
            onClick={() => onDelete(row)}
            sx={{ textTransform: 'none', fontWeight: 600 }}
          >
            Hapus
          </Button>
        </Box>
      )
    }
  ]

  return (
    <DataTable
      rows={rows}
      columns={columns}
      getRowId={row => row.id}
      loading={loading}
      error={error}
      emptyMessage='Tidak ada akun pengguna.'
      ariaLabel='Daftar pengguna'
    />
  )
}

export default UsersTable
