'use client'

import { useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import dynamic from 'next/dynamic'
import {
  Alert,
  Box,
  Button,
  Card,
  Checkbox,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  FormControlLabel,
  IconButton,
  List,
  ListItemButton,
  Menu,
  MenuItem,
  Stack,
  TextField,
  Tooltip,
  Typography
} from '@mui/material'
import AreaFormDialog from '../components/AreaFormDialog'
import { useAreasPage } from '../hooks/useAreasPage'
import { formatHectares } from '../lib'
import { areaError } from '../errors'
import { TreeFormDialog } from '@/features/trees'

const AreaBoundaryMap = dynamic(() => import('../components/AreaBoundaryMap'), {
  ssr: false,
  loading: () => (
    <Stack alignItems='center' justifyContent='center' sx={{ minHeight: 560 }}>
      <CircularProgress />
      <Typography sx={{ mt: 2 }}>Memuat peta kawasan…</Typography>
    </Stack>
  )
})

export default function AreasPage() {
  const page = useAreasPage()
  const router = useRouter()
  const fileInput = useRef<HTMLInputElement>(null)
  const [editAnchor, setEditAnchor] = useState<HTMLElement | null>(null)
  const [editId, setEditId] = useState<string | null>(null)
  const editArea = page.areaList.find(area => area.id === editId)
  if (page.session.isError)
    return (
      <Alert severity='error' action={<Button onClick={() => void page.session.refetch()}>Coba Lagi</Button>}>
        {areaError(page.session.error)}
      </Alert>
    )
  if (!page.profile)
    return (
      <Stack alignItems='center' sx={{ py: 8 }}>
        <CircularProgress />
        <Typography sx={{ mt: 2 }}>Memuat akses kawasan…</Typography>
      </Stack>
    )
  if (!page.canManage) return <Alert severity='warning'>Anda tidak memiliki akses pengelolaan kawasan.</Alert>

  return (
    <Stack spacing={3}>
      <Box>
        <Typography variant='h5'>Kawasan & WebGIS</Typography>
        <Typography color='text.secondary' variant='body2'>
          Tambah informasi kawasan, lalu kelola batas wilayah langsung di peta.
        </Typography>
      </Box>
      {page.feedback && (
        <Alert severity={page.feedback.severity} onClose={() => page.setFeedback(null)}>
          {page.feedback.message}
        </Alert>
      )}
      {page.areas.isError && (
        <Alert severity='error' action={<Button onClick={() => void page.areas.refetch()}>Coba Lagi</Button>}>
          {areaError(page.areas.error)}
        </Alert>
      )}
      {page.trees.isError && (
        <Alert severity='error' action={<Button onClick={() => void page.trees.refetch()}>Coba Lagi</Button>}>
          Titik pohon gagal dimuat: {areaError(page.trees.error)}
        </Alert>
      )}
      <Card
        sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', lg: 'minmax(0, 1fr) 340px' }, overflow: 'hidden' }}
      >
        <Box sx={{ minWidth: 0 }}>
          <AreaBoundaryMap
            areas={page.areas.data ?? []}
            selectedId={page.selectedId}
            editing={page.editing}
            disabled={page.pending}
            draft={page.draft}
            onChange={page.changeDraft}
            onDrawingChange={page.setDrawing}
            onSelect={page.select}
            onError={page.mapError}
            onSave={() => void page.saveBoundary()}
            onCancel={page.cancelEdit}
            onImport={() => fileInput.current?.click()}
            trees={page.trees.data ?? []}
            placingTree={page.placingTree}
            canRegisterTree={page.canRegisterTree}
            onRegisterTree={page.startTree}
            onCancelTree={page.cancelTree}
            onPickTree={page.pickTree}
            onEditTree={page.editTree}
          />
        </Box>
        <Stack
          sx={{
            borderLeft: { lg: 1 },
            borderTop: { xs: 1, lg: 0 },
            borderColor: 'divider',
            maxHeight: { lg: 'calc(100vh - 240px)' },
            minHeight: 560
          }}
        >
          <Stack spacing={2} sx={{ p: 3 }}>
            <Stack direction='row' justifyContent='space-between' alignItems='center'>
              <Typography variant='h6'>Kawasan</Typography>
              <Chip size='small' label={page.areas.data?.length ?? 0} />
            </Stack>
            <Button variant='contained' onClick={() => page.openForm(null)} disabled={page.pending}>
              + Tambah Kawasan
            </Button>
            <TextField
              size='small'
              label='Cari kawasan'
              value={page.search}
              onChange={event => page.setSearch(event.target.value)}
            />
          </Stack>
          <Divider />
          <Box sx={{ overflowY: 'auto', flex: 1, minHeight: 100 }}>
            {page.areas.isPending && (
              <Stack alignItems='center' sx={{ p: 3 }}>
                <CircularProgress size={24} />
                <Typography variant='body2'>Memuat kawasan…</Typography>
              </Stack>
            )}
            {!page.areas.isPending && !page.areas.isError && !page.areas.data?.length && (
              <Typography color='text.secondary' sx={{ p: 3 }}>
                Belum ada kawasan. Tambahkan kawasan pertama Anda.
              </Typography>
            )}
            {Boolean(page.areas.data?.length) &&
              !page.areas.data?.some(area => area.name.toLowerCase().includes(page.search.toLowerCase())) && (
                <Typography sx={{ p: 3 }}>Kawasan tidak ditemukan.</Typography>
              )}
            <List disablePadding>
              {page.areas.data
                ?.filter(area => area.name.toLowerCase().includes(page.search.toLowerCase()))
                .map(area => (
                  <Box
                    component='li'
                    key={area.id}
                    sx={{
                      display: 'flex',
                      alignItems: 'center',
                      bgcolor: page.selectedId === area.id ? 'action.selected' : undefined
                    }}
                  >
                    <ListItemButton
                      selected={page.selectedId === area.id}
                      onClick={() => page.select(area.id)}
                      disabled={page.pending}
                      sx={{ flex: 1, minWidth: 0, px: 2, py: 2 }}
                    >
                      <Box sx={{ minWidth: 0, flex: 1 }}>
                        <Typography variant='subtitle2' sx={{ overflowWrap: 'anywhere' }}>
                          {area.name}
                        </Typography>
                        <Typography variant='caption' color='text.secondary'>
                          {formatHectares(area.hectares)} ·{' '}
                          {area.publicationStatus === 'PUBLISHED' ? 'Dipublikasikan' : 'Draft'}
                        </Typography>
                      </Box>
                    </ListItemButton>
                    <Stack direction='row' sx={{ pr: 1, flexShrink: 0 }}>
                      <Tooltip title='Detail kawasan'>
                        <IconButton
                          size='small'
                          aria-label={`Detail ${area.name}`}
                          disabled={page.pending}
                          onClick={() => router.push(`/dashboard/areas/${area.id}`)}
                        >
                          <i className='ri-information-line' />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title='Edit kawasan'>
                        <IconButton
                          size='small'
                          aria-label={`Edit ${area.name}`}
                          disabled={page.pending}
                          onClick={event => {
                            setEditId(area.id)
                            setEditAnchor(event.currentTarget)
                          }}
                        >
                          <i className='ri-edit-line' />
                        </IconButton>
                      </Tooltip>
                      {page.canDelete && (
                        <Tooltip title='Hapus kawasan'>
                          <IconButton
                            size='small'
                            color='error'
                            aria-label={`Hapus ${area.name}`}
                            disabled={page.pending}
                            onClick={() => page.requestDelete(area.id)}
                          >
                            <i className='ri-delete-bin-line' />
                          </IconButton>
                        </Tooltip>
                      )}
                    </Stack>
                  </Box>
                ))}
            </List>
          </Box>
          <Typography variant='caption' color='text.secondary' sx={{ p: 2 }}>
            Pilih kawasan untuk fokus peta. Gunakan ikon detail, edit, atau hapus.
          </Typography>
        </Stack>
      </Card>
      <Menu anchorEl={editAnchor} open={Boolean(editAnchor)} onClose={() => setEditAnchor(null)}>
        <MenuItem
          onClick={() => {
            if (editId) page.openForm(editId)
            setEditAnchor(null)
          }}
        >
          <i className='ri-edit-line' style={{ marginInlineEnd: 8 }} />
          Edit Informasi
        </MenuItem>
        <MenuItem
          onClick={() => {
            if (editId) page.beginEdit(editId)
            setEditAnchor(null)
          }}
        >
          <i className='ri-shape-line' style={{ marginInlineEnd: 8 }} />
          {editArea?.boundaries_geojson ? 'Edit Batas' : 'Buat Batas'}
        </MenuItem>
      </Menu>
      <Dialog
        open={Boolean(page.deleteAreaItem)}
        onClose={page.pending ? undefined : page.closeDelete}
        maxWidth='xs'
        fullWidth
      >
        <DialogTitle>Hapus Kawasan?</DialogTitle>
        <DialogContent>
          <Stack spacing={2}>
            {page.deleteError && <Alert severity='error'>{page.deleteError}</Alert>}
            <Typography>
              Kawasan <strong>{page.deleteAreaItem?.name}</strong> beserta batas, zona, profil, dan dokumennya akan
              dihapus permanen.
            </Typography>
            <Alert severity='warning'>Kawasan yang masih memiliki pohon atau penugasan tidak dapat dihapus.</Alert>
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button disabled={page.pending} onClick={page.closeDelete}>
            Batal
          </Button>
          <Button color='error' variant='contained' disabled={page.pending} onClick={() => void page.deleteArea()}>
            {page.pending ? 'Menghapus…' : 'Hapus Kawasan'}
          </Button>
        </DialogActions>
      </Dialog>
      <input
        ref={fileInput}
        hidden
        type='file'
        accept='.zip,.geojson,.json'
        onChange={event => {
          void page.importFile(event.target.files?.[0])
          event.target.value = ''
        }}
      />
      {page.importing && (
        <Alert severity='info' icon={<CircularProgress size={18} />}>
          Membaca dan memetakan file batas…
        </Alert>
      )}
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
            page.setFeedback({ severity: 'success', message: 'Pohon disimpan dan tampil sebagai titik di WebGIS.' })
          }
        />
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
      <Dialog open={page.layers.length > 0} onClose={() => page.setLayers([])} maxWidth='sm' fullWidth>
        <DialogTitle>Preview Import Batas</DialogTitle>
        <DialogContent dividers>
          <Alert severity='info' sx={{ mb: 2 }}>
            Pilih layer polygon. Setelah diterapkan, peta akan fokus ke hasil import dan batas masih dapat diedit
            sebelum disimpan.
          </Alert>
          {page.layers.map((layer, index) => (
            <FormControlLabel
              key={index}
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
          {page.draft && (
            <Alert severity='warning' sx={{ mt: 2 }}>
              Terapkan akan mengganti seluruh batas dalam draft saat ini. Data tersimpan belum berubah.
            </Alert>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => page.setLayers([])}>Batal</Button>
          <Button variant='contained' disabled={!page.selectedLayers.length} onClick={page.applyImport}>
            Terapkan ke Peta
          </Button>
        </DialogActions>
      </Dialog>
    </Stack>
  )
}
