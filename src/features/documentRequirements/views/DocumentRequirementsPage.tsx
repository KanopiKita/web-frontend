'use client'

import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Card from '@mui/material/Card'
import MenuItem from '@mui/material/MenuItem'
import Stack from '@mui/material/Stack'
import TextField from '@mui/material/TextField'

import PageHeader from '@/components/ui/PageHeader'
import Can from '@/features/access/components/Can'

import DeleteDocumentRequirementDialog from '../components/DeleteDocumentRequirementDialog'
import DocumentRequirementFormDialog from '../components/DocumentRequirementFormDialog'
import DocumentRequirementsTable from '../components/DocumentRequirementsTable'
import { useDocumentRequirementsPage } from '../hooks/useDocumentRequirementsPage'
import { REQUIREMENT_ACCOUNT_TYPE_OPTIONS, REQUIREMENT_ROLE_OPTIONS } from '../lib'

export default function DocumentRequirementsPage() {
  const page = useDocumentRequirementsPage()

  return (
    <Stack spacing={4}>
      <PageHeader
        title='Persyaratan Dokumen Onboarding'
        description='Atur dokumen yang perlu diunggah setiap role pemohon saat mendaftar, lengkap dengan tipe file dan ukuran maksimalnya.'
        actions={
          <Can permission='onboarding.requirements.create'>
            <Button
              variant='contained'
              startIcon={<i className='ri-add-line' />}
              onClick={page.openCreate}
              sx={{ bgcolor: '#176B4D', '&:hover': { bgcolor: '#104D39' } }}
            >
              Tambah Persyaratan
            </Button>
          </Can>
        }
      />

      {page.feedback && (
        <Alert severity={page.feedback.type} onClose={page.clearFeedback} sx={{ borderRadius: '12px' }}>
          {page.feedback.message}
        </Alert>
      )}

      <Card sx={{ borderRadius: '16px', border: '1px solid #DFE7E0' }}>
        <Box sx={{ p: 3, display: 'flex', gap: 2, flexWrap: 'wrap', alignItems: 'center' }}>
          <TextField
            select
            size='small'
            label='Filter Role'
            value={page.roleFilter}
            onChange={event =>
              page.setRoleFilter(event.target.value as typeof page.roleFilter)
            }
            sx={{ minWidth: 220 }}
          >
            <MenuItem value='ANY'>Semua Role</MenuItem>
            {REQUIREMENT_ROLE_OPTIONS.map(option => (
              <MenuItem key={option.value} value={option.value}>
                {option.label}
              </MenuItem>
            ))}
          </TextField>
          <TextField
            select
            size='small'
            label='Filter Tipe Akun'
            value={page.accountFilter}
            onChange={event =>
              page.setAccountFilter(event.target.value as typeof page.accountFilter)
            }
            sx={{ minWidth: 220 }}
          >
            <MenuItem value='ANY'>Semua Tipe Akun</MenuItem>
            {REQUIREMENT_ACCOUNT_TYPE_OPTIONS.map(option => (
              <MenuItem key={option.value} value={option.value}>
                {option.label}
              </MenuItem>
            ))}
          </TextField>
          <TextField
            select
            size='small'
            label='Filter Status'
            value={page.statusFilter}
            onChange={event =>
              page.setStatusFilter(event.target.value as typeof page.statusFilter)
            }
            sx={{ minWidth: 180 }}
          >
            <MenuItem value='ALL'>Semua Status</MenuItem>
            <MenuItem value='ACTIVE'>Aktif</MenuItem>
            <MenuItem value='INACTIVE'>Nonaktif</MenuItem>
          </TextField>
        </Box>

        <DocumentRequirementsTable
          rows={page.rows}
          loading={page.loading}
          error={page.error}
          onEdit={page.openEdit}
          onDelete={page.openDelete}
        />
      </Card>

      <DocumentRequirementFormDialog
        open={page.formOpen}
        editing={page.editing}
        form={page.form}
        isPending={page.isPending}
        onClose={page.closeForm}
        onSubmit={page.submitForm}
      />

      <DeleteDocumentRequirementDialog
        requirement={page.deleting}
        isPending={page.isDeleting}
        onClose={page.closeDelete}
        onConfirm={page.confirmDelete}
      />
    </Stack>
  )
}
