'use client'

import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Chip from '@mui/material/Chip'
import CircularProgress from '@mui/material/CircularProgress'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogTitle from '@mui/material/DialogTitle'
import MenuItem from '@mui/material/MenuItem'
import Table from '@mui/material/Table'
import TableBody from '@mui/material/TableBody'
import TableCell from '@mui/material/TableCell'
import TableContainer from '@mui/material/TableContainer'
import TableHead from '@mui/material/TableHead'
import TableRow from '@mui/material/TableRow'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'

import { Controller } from 'react-hook-form'

import { ORGANIZATION_MEMBER_ROLE_OPTIONS } from '../lib'
import type { OrganizationMembersDialogProps } from '../types'

export default function OrganizationMembersDialog({
  open,
  organizationName,
  members,
  users,
  loadingMembers,
  loadingUsers,
  membersError,
  usersError,
  form,
  onSubmit,
  isPending,
  onClose
}: OrganizationMembersDialogProps) {
  const { control, formState } = form
  const { errors } = formState

  return (
    <Dialog open={open} onClose={onClose} maxWidth='md' fullWidth>
      <DialogTitle sx={{ fontWeight: 700 }}>
        Kelola Anggota Staf & Surveyor ({organizationName})
      </DialogTitle>

      <DialogContent dividers sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
        <Box
          component='form'
          onSubmit={onSubmit}
          sx={{ display: 'flex', gap: 1.5, alignItems: 'center', flexWrap: 'wrap' }}
        >
          <Controller
            name='userId'
            control={control}
            render={({ field }) => (
              <TextField
                {...field}
                select
                label='Pilih Akun Pengguna *'
                size='small'
                disabled={loadingUsers}
                sx={{ minWidth: 260 }}
                error={Boolean(errors.userId)}
                helperText={errors.userId?.message}
              >
                {users.map(user => (
                  <MenuItem key={user.id} value={user.id}>
                    {user.name} ({user.email})
                  </MenuItem>
                ))}
              </TextField>
            )}
          />

          <Controller
            name='roleCode'
            control={control}
            render={({ field }) => (
              <TextField
                {...field}
                select
                label='Peran di Organisasi *'
                size='small'
                sx={{ minWidth: 160 }}
                error={Boolean(errors.roleCode)}
                helperText={errors.roleCode?.message}
              >
                {ORGANIZATION_MEMBER_ROLE_OPTIONS.map(option => (
                  <MenuItem key={option.value} value={option.value}>
                    {option.label}
                  </MenuItem>
                ))}
              </TextField>
            )}
          />

          <Button
            type='submit'
            variant='contained'
            disabled={isPending}
            sx={{
              bgcolor: '#21865B',
              color: '#ffffff',
              textTransform: 'none',
              fontWeight: 600,
              height: 40
            }}
          >
            + Tugaskan ke Organisasi
          </Button>
        </Box>

        {usersError && <Alert severity='error'>{usersError}</Alert>}

        <Typography variant='subtitle2' sx={{ fontWeight: 700, mt: 1 }}>
          Daftar Anggota Aktif Lembaga:
        </Typography>

        {loadingMembers ? (
          <Box sx={{ py: 3, textAlign: 'center' }}>
            <CircularProgress size={24} sx={{ color: '#176B4D' }} />
          </Box>
        ) : membersError ? (
          <Alert severity='error'>{membersError}</Alert>
        ) : members.length === 0 ? (
          <Typography variant='body2' sx={{ color: 'text.secondary', fontStyle: 'italic' }}>
            Belum ada anggota staf yang ditugaskan ke lembaga ini. Gunakan form di atas untuk
            menugaskan surveyor/staf.
          </Typography>
        ) : (
          <TableContainer sx={{ border: '1px solid #DFE7E0', borderRadius: '8px' }}>
            <Table size='small'>
              <TableHead sx={{ bgcolor: 'action.hover' }}>
                <TableRow>
                  <TableCell sx={{ fontWeight: 600 }}>Nama Anggota</TableCell>
                  <TableCell sx={{ fontWeight: 600 }}>Email</TableCell>
                  <TableCell sx={{ fontWeight: 600 }}>Role Organisasi</TableCell>
                  <TableCell sx={{ fontWeight: 600 }}>Status</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {members.map(member => (
                  <TableRow key={member.key} hover>
                    <TableCell sx={{ fontWeight: 600 }}>{member.name}</TableCell>
                    <TableCell>{member.email}</TableCell>
                    <TableCell>
                      <Chip label={member.role} size='small' color='success' />
                    </TableCell>
                    <TableCell>
                      <Chip label={member.status} size='small' variant='outlined' />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        )}
      </DialogContent>

      <DialogActions sx={{ p: 2.5 }}>
        <Button onClick={onClose} sx={{ textTransform: 'none', color: 'text.secondary' }}>
          Tutup
        </Button>
      </DialogActions>
    </Dialog>
  )
}
