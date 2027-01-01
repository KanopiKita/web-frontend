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
import DeleteSpeciesDialog from '../components/DeleteSpeciesDialog'
import SpeciesFormDialog from '../components/SpeciesFormDialog'
import SpeciesImageDialog from '../components/SpeciesImageDialog'
import SpeciesTable from '../components/SpeciesTable'
import { useSpeciesPage } from '../hooks/useSpeciesPage'
import { IUCN_BADGE } from '../lib'

export default function SpeciesPage() {
  const page = useSpeciesPage()

  return (
    <Stack spacing={4}>
      <PageHeader
        title='Master Data Spesies Pohon & Taksonomi'
        description='Referensi taksonomi spesies pohon untuk kegiatan survei lapangan dan katalog adopsi.'
        actions={
          <Can permission='species.create'>
            <Button variant='contained' startIcon={<i className='ri-add-line' />} onClick={page.openCreate}>
              Tambah Spesies Baru
            </Button>
          </Can>
        }
      />

      {page.feedback && (
        <Alert severity={page.feedbackType} onClose={page.clearFeedback}>
          {page.feedback}
        </Alert>
      )}

      <Card sx={{ borderRadius: '16px', border: '1px solid #DFE7E0' }}>
        <Box sx={{ p: 3, display: 'flex', gap: 2, flexWrap: 'wrap', alignItems: 'center' }}>
          <TextField
            size='small'
            label='Cari spesies'
            placeholder='Nama lokal, ilmiah, atau famili'
            value={page.search}
            onChange={event => page.setSearch(event.target.value)}
            sx={{ flex: '1 1 280px', minWidth: 240 }}
          />
          <TextField
            select
            size='small'
            label='Asal Ekosistem'
            value={page.nativeFilter}
            onChange={event =>
              page.setNativeFilter(event.target.value as 'ALL' | 'NATIVE' | 'NON_NATIVE')
            }
            sx={{ minWidth: 210 }}
          >
            <MenuItem value='ALL'>Semua Ekosistem</MenuItem>
            <MenuItem value='NATIVE'>Endemik / Native</MenuItem>
            <MenuItem value='NON_NATIVE'>Introduksi / Non-Native</MenuItem>
          </TextField>
          <TextField
            select
            size='small'
            label='Status Konservasi'
            value={page.iucnFilter}
            onChange={event => page.setIucnFilter(event.target.value)}
            sx={{ minWidth: 230 }}
          >
            <MenuItem value='ALL'>Semua Status IUCN</MenuItem>
            {Object.entries(IUCN_BADGE).map(([code, badge]) => (
              <MenuItem key={code} value={code}>
                {badge.label}
              </MenuItem>
            ))}
          </TextField>
        </Box>

        <SpeciesTable
          rows={page.rows}
          loading={page.loading}
          error={page.error}
          onEdit={page.openEdit}
          onImage={page.openImage}
          onDelete={page.openDelete}
        />
      </Card>

      <SpeciesFormDialog
        open={page.formOpen}
        mode={page.editing ? 'edit' : 'create'}
        editing={page.editing}
        form={page.form}
        imagePreview={page.formImagePreview}
        isPending={page.isPending}
        error={null}
        onClose={page.closeForm}
        onSubmit={page.submitForm}
        onChooseImage={page.chooseFormImage}
        onRemoveImage={page.removeFormImage}
      />

      <SpeciesImageDialog
        species={page.imageSpecies}
        preview={page.imagePreview}
        isPending={page.isImagePending}
        canSave={page.imageCanSave}
        error={null}
        onClose={page.closeImage}
        onChooseImage={page.chooseDialogImage}
        onRemoveImage={page.removeDialogImage}
        onSave={() => void page.saveImage()}
      />

      <DeleteSpeciesDialog
        species={page.deleting}
        isPending={page.isDeleting}
        onClose={page.closeDelete}
        onConfirm={() => void page.confirmDelete()}
      />
    </Stack>
  )
}
