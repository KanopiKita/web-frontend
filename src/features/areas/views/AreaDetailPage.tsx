'use client'

import { useEffect, useRef } from 'react'

import { useRouter, useSearchParams } from 'next/navigation'

import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Checkbox from '@mui/material/Checkbox'
import Chip from '@mui/material/Chip'
import CircularProgress from '@mui/material/CircularProgress'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogTitle from '@mui/material/DialogTitle'
import FormControlLabel from '@mui/material/FormControlLabel'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'

import { TreeFormDialog } from '@/features/trees'
import AreaAdoptionPricing from '../components/AreaAdoptionPricing'
import AreaDetailDashboard from '../components/AreaDetailDashboard'
import AreaFormDialog from '../components/AreaFormDialog'
import { areaError } from '../errors'
import { useAreasPage } from '../hooks/useAreasPage'
import { formatHectares } from '../lib'

type Props = {
  areaId: string
}

export default function AreaDetailPage({ areaId }: Props) {
  const router = useRouter()
  const searchParams = useSearchParams()
  const page = useAreasPage()
  const fileInput = useRef<HTMLInputElement>(null)
  const initialized = useRef(false)
  const area = page.areaList.find(item => item.id === areaId) ?? null
  const requestedEdit = searchParams.get('edit')

  useEffect(() => {
    if (!page.profile || !page.areaList.some(item => item.id === areaId)) return

    page.select(areaId)

    if (!initialized.current) {
      initialized.current = true
      if (page.canManage && requestedEdit === 'info') page.openForm(areaId)
      if (page.canManage && requestedEdit === 'webgis') page.beginEdit(areaId)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [areaId, requestedEdit, page.profile, page.areaList.length, page.canManage])

  if (page.session.isError || page.areas.isError) {
    return (
      <Stack spacing={2}>
        <Button
          variant='text'
          startIcon={<i className='ri-arrow-left-line' />}
          onClick={() => router.push('/dashboard/areas')}
          sx={{ alignSelf: 'flex-start' }}
        >
          Kembali ke daftar kawasan
        </Button>
        <Alert
          severity='error'
          action={<Button onClick={() => void page.areas.refetch()}>Coba Lagi</Button>}
        >
          {areaError(page.session.error ?? page.areas.error)}
        </Alert>
      </Stack>
    )
  }

  if (!page.profile || page.areas.isPending) {
    return (
      <Stack alignItems='center' sx={{ py: 10 }}>
        <CircularProgress />
        <Typography sx={{ mt: 2 }} color='text.secondary'>
          Memuat detail kawasan…
        </Typography>
      </Stack>
    )
  }

  if (!area) {
    return (
      <Stack spacing={2}>
        <Button
          variant='text'
          startIcon={<i className='ri-arrow-left-line' />}
          onClick={() => router.push('/dashboard/areas')}
          sx={{ alignSelf: 'flex-start' }}
        >
          Kembali ke daftar kawasan
        </Button>
        <Alert severity='warning'>Kawasan tidak ditemukan atau tidak dapat Anda akses.</Alert>
      </Stack>
    )
  }

  const canReview = page.platform || Boolean(page.profile.capabilities.includes('area.publish'))
  const canPublish = canReview

  return (
    <Stack spacing={3} sx={{ maxWidth: 1200, mx: 'auto', width: '100%' }}>
      <Box>
        <Button
          variant='text'
          startIcon={<i className='ri-arrow-left-line' />}
          onClick={() => router.push('/dashboard/areas')}
          sx={{ alignSelf: 'flex-start', mb: 1 }}
        >
          Kembali ke daftar kawasan
        </Button>

        <Stack
          direction={{ xs: 'column', md: 'row' }}
          justifyContent='space-between'
          alignItems={{ xs: 'flex-start', md: 'flex-start' }}
          gap={2}
          flexWrap='wrap'
        >
          <Box sx={{ flex: '1 1 420px', minWidth: 0 }}>
            <Typography variant='h5' sx={{ fontWeight: 700 }}>
              {area.name}
            </Typography>
            {area.description && (
              <Typography variant='body2' color='text.secondary' sx={{ maxWidth: 720 }}>
                {area.description}
              </Typography>
            )}
            <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', alignItems: 'center', mt: 1.5 }}>
              {area.organization && <Chip size='small' label={`Pengelola: ${area.organization.name}`} />}
              <Chip size='small' label={`Legalitas: ${area.legalStatus}`} />
              <Chip
                size='small'
                color={area.publicationStatus === 'PUBLISHED' ? 'success' : 'default'}
                label={area.publicationStatus === 'PUBLISHED' ? 'Dipublikasikan' : 'Draft'}
              />
              <Chip size='small' variant='outlined' label={formatHectares(area.hectares)} />
              <Chip size='small' variant='outlined' label={`${area._count?.trees ?? 0} pohon`} />
            </Box>
          </Box>

          {page.canManage && (
            <Stack direction='row' spacing={1} flexWrap='wrap' sx={{ alignItems: 'center', flexShrink: 0 }}>
              <Button variant='outlined' startIcon={<i className='ri-edit-line' />} onClick={() => page.openForm(area.id)}>
                Edit Informasi
              </Button>
              {!page.editing && (
                <Button
                  variant='contained'
                  startIcon={<i className='ri-map-2-line' />}
                  onClick={() => page.beginEdit(area.id)}
                >
                  Kelola WebGIS
                </Button>
              )}
              {page.editing && (
                <Button variant='outlined' color='error' onClick={page.cancelEdit}>
                  Batal Edit WebGIS
                </Button>
              )}
            </Stack>
          )}
        </Stack>
      </Box>

      {page.feedback && (
        <Alert severity={page.feedback.severity} onClose={() => page.setFeedback(null)}>
          {page.feedback.message}
        </Alert>
      )}
      {page.editing && (
        <Alert severity='info'>
          Format batas yang didukung: satu .geojson/.json, satu .zip shapefile berisi .shp/.shx/.dbf/.prj, atau pilih
          keempat file .shp/.shx/.dbf/.prj sekaligus.
        </Alert>
      )}
      {page.importing && (
        <Alert severity='info' icon={<CircularProgress size={18} />}>
          Membaca dan memetakan file batas…
        </Alert>
      )}

      <AreaAdoptionPricing area={area} />

      <AreaDetailDashboard
        area={area}
        trees={page.trees.data ?? []}
        onOpenDocument={documentId => void page.openDocument(documentId)}
        canReview={canReview}
        canPublish={canPublish}
        pending={page.pending}
        onReviewLegal={status => void page.reviewLegal(status)}
        onPublish={() => void page.publish()}
        editingMap={page.editing}
        mapDraft={page.draft}
        mapDisabled={page.pending}
        canRegisterTree={page.canRegisterTree}
        placingTree={page.placingTree}
        onMapChange={page.changeDraft}
        onDrawingChange={page.setDrawing}
        onMapImport={() => fileInput.current?.click()}
        onSaveMap={() => void page.saveBoundary()}
        onCancelMap={page.cancelEdit}
        onRegisterTree={page.startTree}
        onCancelTree={page.cancelTree}
        onPickTree={page.pickTree}
        onEditTree={page.editTree}
        onUploadDocument={file => void page.uploadLegalDocument(file)}
        documentPending={page.documentPending}
      />

      <input
        ref={fileInput}
        hidden
        type='file'
        multiple
        accept='.zip,.geojson,.json,.shp,.shx,.dbf,.prj'
        onChange={event => {
          void page.importFiles(Array.from(event.target.files ?? []))
          event.target.value = ''
        }}
      />

      {page.layers.length > 0 && (
        <Dialog open onClose={() => page.setLayers([])} maxWidth='sm' fullWidth>
          <DialogTitle>Preview Import Batas</DialogTitle>
          <DialogContent dividers>
            <Alert severity='info' sx={{ mb: 2 }}>
              Pilih layer polygon. Setelah diterapkan, peta akan fokus ke hasil import dan batas masih dapat diedit
              sebelum disimpan.
            </Alert>
            {page.layers.map((layer, index) => (
              <FormControlLabel
                key={`${layer.name}-${index}`}
                control={
                  <Checkbox
                    checked={page.selectedLayers.includes(index)}
                    onChange={(_, checked) =>
                      page.setSelectedLayers(current =>
                        checked ? [...current, index] : current.filter(value => value !== index)
                      )
                    }
                  />
                }
                label={`${layer.name} · ${layer.geometry.coordinates.length} polygon`}
              />
            ))}
          </DialogContent>
          <DialogActions>
            <Button onClick={() => page.setLayers([])}>Batal</Button>
            <Button variant='contained' disabled={!page.selectedLayers.length} onClick={page.applyImport}>
              Terapkan ke Peta
            </Button>
          </DialogActions>
        </Dialog>
      )}

      <Dialog open={Boolean(page.confirmAction)} onClose={() => page.setConfirmAction(null)}>
        <DialogTitle>Buang perubahan batas?</DialogTitle>
        <DialogContent>Perubahan belum disimpan. Batas yang tersimpan sebelumnya tidak akan berubah.</DialogContent>
        <DialogActions>
          <Button onClick={() => page.setConfirmAction(null)}>Lanjutkan Edit</Button>
          <Button
            color='error'
            onClick={() => {
              page.confirmAction?.()
              page.setConfirmAction(null)
            }}
          >
            Buang Perubahan
          </Button>
        </DialogActions>
      </Dialog>

      {page.formOpen && (
        <AreaFormDialog
          open
          area={page.formArea}
          platform={page.platform}
          organizations={page.organizations.data ?? []}
          organizationsLoading={page.organizations.isPending}
          organizationsError={page.organizations.isError ? areaError(page.organizations.error) : null}
          pending={page.pending}
          error={page.formError}
          onClose={page.closeForm}
          onSave={page.saveForm}
        />
      )}

      {page.treeFormOpen && (
        <TreeFormDialog
          open
          initialAreaId={page.selectedId ?? undefined}
          initialCoordinates={page.treeCoordinates}
          tree={page.treeEditItem}
          onClose={page.closeTreeForm}
          onSaved={() =>
            page.setFeedback({
              severity: 'success',
              message: 'Pohon disimpan dan tampil sebagai titik di WebGIS.'
            })
          }
        />
      )}
    </Stack>
  )
}
