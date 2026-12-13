'use client'

import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Card from '@mui/material/Card'
import CardHeader from '@mui/material/CardHeader'
import Chip from '@mui/material/Chip'
import Typography from '@mui/material/Typography'

import ToastAlert from '@/components/shared/ToastAlert'
import PageHeader from '@/components/ui/PageHeader'

import OrganizationFormDialog from '../components/OrganizationFormDialog'
import OrganizationMembersDialog from '../components/OrganizationMembersDialog'
import OrganizationsTable from '../components/OrganizationsTable'
import { useOrganizationsPage } from '../hooks/useOrganizationsPage'

export default function OrganizationsPage() {
  const page = useOrganizationsPage()

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 5, maxWidth: '100%' }}>
      <PageHeader
        title='Master Organisasi & Lembaga Pengelola Kawasan'
        description='Manajemen yayasan konservasi, LPHA hutan adat, instansi pemerintah, dan mitra CSR korporasi.'
        actions={
          <>
            <Button
              variant='outlined'
              startIcon={<i className='ri-download-2-line' />}
              onClick={page.exportCsv}
              sx={{ borderColor: '#176B4D', color: '#176B4D', textTransform: 'none', fontWeight: 600 }}
            >
              Ekspor Data (CSV)
            </Button>
            <Button
              variant='contained'
              startIcon={<i className='ri-building-2-line' />}
              onClick={page.openCreate}
              sx={{ bgcolor: '#176B4D', color: '#ffffff', fontWeight: 600 }}
            >
              Tambah Organisasi Mitra
            </Button>
          </>
        }
      />

      <ToastAlert
        open={Boolean(page.feedback)}
        message={page.feedback?.message || ''}
        severity={page.feedback?.type || 'info'}
        onClose={page.clearFeedback}
      />

      <Card sx={{ borderRadius: '16px', border: '1px solid #DFE7E0' }}>
        <CardHeader
          title={
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
              <Typography variant='h6' sx={{ fontWeight: 700 }}>
                Daftar Organisasi Terdaftar
              </Typography>
              <Chip
                label={`${page.organizations.length} Organisasi Terdaftar`}
                size='small'
                color='success'
                sx={{ fontWeight: 600 }}
              />
            </Box>
          }
        />

        <OrganizationsTable
          rows={page.organizations}
          loading={page.organizationsLoading}
          error={page.organizationsError}
          onEdit={page.openEdit}
          onManageMembers={page.openMembers}
          onVerify={page.verifyOrganization}
        />
      </Card>

      <OrganizationFormDialog
        open={page.createOpen}
        mode='create'
        form={page.createForm}
        isPending={page.isCreating}
        onClose={page.closeCreate}
        onSubmit={page.submitCreate}
      />

      <OrganizationFormDialog
        open={Boolean(page.editingOrganization)}
        mode='edit'
        form={page.editForm}
        isPending={page.isUpdating}
        onClose={page.closeEdit}
        onSubmit={page.submitEdit}
      />

      <OrganizationMembersDialog
        open={Boolean(page.membersOrganization)}
        organizationName={page.membersOrganization?.name ?? ''}
        members={page.members}
        users={page.users}
        loadingMembers={page.loadingMembers}
        loadingUsers={page.loadingUsers}
        membersError={page.membersError}
        usersError={page.usersError}
        form={page.membersForm}
        onSubmit={page.submitMember}
        isPending={page.isAddingMember}
        onClose={page.closeMembers}
      />
    </Box>
  )
}
