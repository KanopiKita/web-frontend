'use client'

import Box from '@mui/material/Box'
import IconButton from '@mui/material/IconButton'
import Tooltip from '@mui/material/Tooltip'
import Typography from '@mui/material/Typography'

import { DataTable, StatusChip } from '@/components/ui'
import { useCan } from '@/features/access/hooks/useAccess'
import type { DataTableColumn } from '@/components/ui'

import {
  getRoleMeta,
  getVerificationLabel,
  getVerificationTone
} from '../lib'
import type { UserRow, UsersTableProps } from '../types'

const UsersTable = ({ rows, loading, error, onEdit, onManage, onRoles, onDelete }: UsersTableProps) => {
  const can = useCan()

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
          {can('users.update') && (
          <Tooltip title='Edit'>
            <IconButton
              size='small'
              aria-label={`Edit ${row.name}`}
              onClick={() => onEdit(row)}
              sx={{
                border: '1px solid #21865B',
                borderRadius: 1.5,
                color: '#21865B',
                '&:hover': { backgroundColor: 'rgba(33, 134, 91, 0.08)' }
              }}
            >
              <i className='ri-edit-line' />
            </IconButton>
          </Tooltip>
          )}
          {can('users.roles.manage') && (
          <Tooltip title='Atur Role'>
            <IconButton
              size='small'
              aria-label={`Atur role ${row.name}`}
              onClick={() => onRoles(row)}
              sx={{
                border: '1px solid #176B4D',
                borderRadius: 1.5,
                color: '#176B4D',
                '&:hover': { backgroundColor: 'rgba(23, 107, 77, 0.08)' }
              }}
            >
              <i className='ri-user-settings-line' />
            </IconButton>
          </Tooltip>
          )}
          {can('users.verify') && (
          <Tooltip title='Kelola Izin'>
            <IconButton
              size='small'
              aria-label={`Kelola izin ${row.name}`}
              onClick={() => onManage(row)}
              sx={{
                border: '1px solid #176B4D',
                borderRadius: 1.5,
                color: '#176B4D',
                '&:hover': { backgroundColor: 'rgba(23, 107, 77, 0.08)' }
              }}
            >
              <i className='ri-key-2-line' />
            </IconButton>
          </Tooltip>
          )}
          {can('users.delete') && (
          <Tooltip title='Hapus'>
            <IconButton
              size='small'
              color='error'
              aria-label={`Hapus ${row.name}`}
              onClick={() => onDelete(row)}
              sx={{
                border: '1px solid',
                borderColor: 'error.main',
                borderRadius: 1.5,
                '&:hover': { backgroundColor: 'rgba(211, 47, 47, 0.08)' }
              }}
            >
              <i className='ri-delete-bin-6-line' />
            </IconButton>
          </Tooltip>
          )}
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
