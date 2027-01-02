'use client'

import { useEffect, useRef, useState } from 'react'

import { useRouter, useSearchParams } from 'next/navigation'

import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Checkbox from '@mui/material/Checkbox'
import CircularProgress from '@mui/material/CircularProgress'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogTitle from '@mui/material/DialogTitle'
import FormControlLabel from '@mui/material/FormControlLabel'
import IconButton from '@mui/material/IconButton'
import Stack from '@mui/material/Stack'
import Tooltip from '@mui/material/Tooltip'
import Typography from '@mui/material/Typography'

import { TreeFormDialog } from '@/features/trees'
import AreaDetailDashboard from '../components/AreaDetailDashboard'
import AreaSettingsDialog from '../components/AreaSettingsDialog'
import { areaError } from '../errors'
import { useAreasPage } from '../hooks/useAreasPage'

type Props = {
  areaId: string
}

export default function AreaDetailPage({ areaId }: Props) {
  const router = useRouter()
  const searchParams = useSearchParams()
  const page = useAreasPage()
  const fileInput = useRef<HTMLInputElement>(null)
  const initialized = useRef(false)
  const [settingsOpen, setSettingsOpen] = useState(false)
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
              <Typography variant='body2' color='text.secondary' sx={{ maxWidth: 720, mt: 0.5 }}>
                {area.description}
              </Typography>
            )}
          </Box>

          {page.canManage && (
            <Stack direction='row' spacing={1} flexWrap='wrap' sx={{ alignItems: 'center', flexShrink: 0 }}>
              {page.editing && (
                <Button variant='outlined' color='error' onClick={page.cancelEdit}>
                  Batal Edit WebGIS
                </Button>
              )}
              <Tooltip title='Pengaturan Kawasan'>
                <IconButton
                  aria-label='Pengaturan Kawasan'
                  onClick={() => setSettingsOpen(true)}
                  sx={{
                    width: 48,
                    height: 48,
                    border: '1px solid',
                    borderColor: 'divider',
                    borderRadius: '10px',
                    color: '#176B4D'
                  }}
                >
                  <i className='ri-settings-3-line' style={{ fontSize: '1.3rem' }} />
                </IconButton>
              </Tooltip>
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

      <AreaDetailDashboard
        area={area}
        trees={page.trees.data ?? []}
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
        onStartAreaEdit={() => page.beginEdit(area.id)}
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
      {page.canManage && (
        <AreaSettingsDialog
          open={settingsOpen}
          area={area}
          documentPending={page.documentPending}
          canReview={canReview}
          canPublish={canPublish}
          pending={page.pending}
          onClose={() => setSettingsOpen(false)}
          onUploadDocument={file => void page.uploadLegalDocument(file)}
          onOpenDocument={documentId => void page.openDocument(documentId)}
          onStartWebgis={() => {
            setSettingsOpen(false)
            page.beginEdit(area.id)
          }}
          onReviewLegal={status => void page.reviewLegal(status)}
          onPublish={() => void page.publish()}
        />
      )}
    </Stack>
  )
}
