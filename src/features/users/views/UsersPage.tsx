'use client'

import { useState } from 'react'

import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Card from '@mui/material/Card'
import CardHeader from '@mui/material/CardHeader'
import Chip from '@mui/material/Chip'
import Typography from '@mui/material/Typography'

import ToastAlert from '@/components/shared/ToastAlert'
import { PageHeader } from '@/components/ui'
import Can from '@/features/access/components/Can'

import EditUserDialog from '../components/EditUserDialog'
import DeleteUserDialog from '../components/DeleteUserDialog'
import InviteUserDialog from '../components/InviteUserDialog'
import UsersTable from '../components/UsersTable'
import VerifyUserDialog from '../components/VerifyUserDialog'
import ManageUserRolesDialog from '../components/ManageUserRolesDialog'
import { useUsersPage } from '../hooks/useUsersPage'
import type { UserRow } from '../types'

const UsersPage = () => {
  const [rolesUser, setRolesUser] = useState<UserRow | null>(null)
  const {
    rows,
    loading,
    error,
    feedback,
    inviteOpen,
    editingUser,
    managingUser,
    deletingUser,
    inviteForm,
    editForm,
    isCreating,
    isUpdating,
    isVerifying,
    isDeleting,
    openInvite,
    closeInvite,
    submitInvite,
    openEdit,
    closeEdit,
    submitEdit,
    openManage,
    closeManage,
    verifyUser,
    openDelete,
    closeDelete,
    deleteUser,
    exportCsv,
    clearFeedback
  } = useUsersPage()

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 6, maxWidth: '100%' }}>
      <PageHeader
        title='Manajemen Pengguna'
        description='Verifikasi akun, pengelolaan hak akses, dan administrasi pengguna platform.'
        actions={
          <>
            <Button
              variant='outlined'
              startIcon={<i className='ri-download-2-line' />}
              onClick={exportCsv}
              sx={{ borderColor: '#176B4D', color: '#176B4D', textTransform: 'none', fontWeight: 600 }}
            >
              Ekspor CSV
            </Button>
            <Can permission='users.create'>
              <Button
                variant='contained'
                startIcon={<i className='ri-user-add-line' />}
                onClick={openInvite}
                sx={{
                  bgcolor: '#176B4D',
                  textTransform: 'none',
                  fontWeight: 600,
                  '&:hover': { bgcolor: '#104D39' }
                }}
              >
                Undang Pengguna
              </Button>
            </Can>
          </>
        }
      />

      <ToastAlert
        open={Boolean(feedback)}
        message={feedback?.message || ''}
        severity={feedback?.type || 'info'}
        onClose={clearFeedback}
      />

      <Card sx={{ borderRadius: '16px', border: '1px solid #DFE7E0', maxWidth: '100%' }}>
        <CardHeader
          title={
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
              <Typography variant='h6' sx={{ fontWeight: 700 }}>
                Daftar Akun Pengguna
              </Typography>
              <Chip label={`${rows.length} Akun`} size='small' color='success' sx={{ fontWeight: 600 }} />
            </Box>
          }
        />

        <UsersTable
          rows={rows}
          loading={loading}
          error={error}
          onEdit={openEdit}
          onManage={openManage}
          onRoles={setRolesUser}
          onDelete={openDelete}
        />
      </Card>

      <InviteUserDialog
        open={inviteOpen}
        onClose={closeInvite}
        form={inviteForm}
        onSubmit={submitInvite}
        isPending={isCreating}
      />

      <EditUserDialog
        open={Boolean(editingUser)}
        onClose={closeEdit}
        form={editForm}
        onSubmit={submitEdit}
        isPending={isUpdating}
      />

      <VerifyUserDialog
        user={managingUser}
        onClose={closeManage}
        onVerify={verifyUser}
        isPending={isVerifying}
      />

      <ManageUserRolesDialog user={rolesUser} onClose={() => setRolesUser(null)} onSaved={() => setRolesUser(null)} />

      <DeleteUserDialog
        user={deletingUser}
        onClose={closeDelete}
        onConfirm={deleteUser}
        isPending={isDeleting}
      />
    </Box>
  )
}

export default UsersPage
