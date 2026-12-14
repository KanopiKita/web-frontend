'use client'

import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Card from '@mui/material/Card'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'

import PageHeader from '@/components/ui/PageHeader'
import Can from '@/features/access/components/Can'
import DeletePackageDialog from '../components/DeletePackageDialog'
import PackageFormDialog from '../components/PackageFormDialog'
import PackageTable from '../components/PackageTable'
import { useAdoptionPackagesPage } from '../hooks/useAdoptionPackagesPage'

export default function AdoptionPackagesPage() {
  const page = useAdoptionPackagesPage()

  return (
    <Stack spacing={4}>
      <PageHeader
        title='Paket & Harga Adopsi'
        description='Kelola paket adopsi pohon, harga, kuota nama sertifikat, dan daftar benefit yang diterima adopter.'
        actions={
          <Can permission='packages.create'>
            <Button variant='contained' startIcon={<i className='ri-add-line' />} onClick={page.openCreate}>
              Buat Paket Adopsi
            </Button>
          </Can>
        }
      />

      {page.feedback && (
        <Alert severity={page.feedback.type} onClose={page.clearFeedback}>
          {page.feedback.message}
        </Alert>
      )}

      <Card sx={{ borderRadius: '16px', border: '1px solid #DFE7E0' }}>
        <Box sx={{ p: 3 }}>
          <Typography variant='h6' sx={{ fontWeight: 700 }}>
            Daftar Paket
          </Typography>
          <Typography variant='body2' color='text.secondary'>
            Setiap paket berlaku untuk 1 pohon per order. Tarik baris untuk mengubah urutan tampil. Benefit ditampilkan sebagai daftar yang didapat adopter.
          </Typography>
        </Box>
        <PackageTable
          rows={page.rows}
          loading={page.loading}
          error={page.error}
          pending={page.submitting || page.deletingPending}
          onEdit={page.openEdit}
          onDelete={page.setDeleting}
          onReorder={rows => void page.reorderRows(rows)}
        />
      </Card>

      <PackageFormDialog
        open={page.formOpen}
        mode={page.editing ? 'edit' : 'create'}
        form={page.form}
        benefits={page.benefits}
        submitting={page.submitting}
        error={page.feedback?.type === 'error' ? page.feedback.message : null}
        onClose={page.closeForm}
        onSubmit={page.submit}
      />

      <DeletePackageDialog
        pkg={page.deleting}
        pending={page.deletingPending}
        onClose={page.closeDelete}
        onConfirm={() => void page.confirmDelete()}
      />
    </Stack>
  )
}
