'use client'

import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import {
  Alert,
  Avatar,
  Box,
  Button,
  Card,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  MenuItem,
  Stack,
  TablePagination,
  TextField,
  Tooltip,
  Typography
} from '@mui/material'
import DataTable from '@/components/ui/DataTable'
import StatusChip from '@/components/ui/StatusChip'
import type { DataTableColumn } from '@/components/ui/types'
import { useTreesPage } from '../hooks/useTreesPage'
import TreeFormDialog from '../components/TreeFormDialog'
import { adoptionLabels, formatPrice, healthLabels } from '../lib'
import { treeError } from '../errors'
import { treeReviewSchema } from '../schemas'
import type { TreeRecord } from '../types'

const headerButtonSx = {
  height: 48,
  minHeight: 48,
  py: 0,
  px: 2.25,
  borderRadius: '10px',
  fontSize: '0.9375rem',
  fontWeight: 600,
  lineHeight: 1.2,
  textTransform: 'none'
} as const

export default function TreesPage() {
  const router = useRouter()
  const page = useTreesPage()
  const reviewForm = useForm({ resolver: zodResolver(treeReviewSchema), defaultValues: { notes: '' } })
  const { selected } = page
  const columns: DataTableColumn<TreeRecord>[] = [
    {
      id: 'tree',
      header: 'Pohon',
      cell: tree => (
        <Stack direction='row' spacing={2} alignItems='center'>
          <Avatar
            variant='rounded'
            src={tree.photo_url ?? undefined}
            alt={tree.species.localName}
            sx={{ width: 56, height: 56 }}
          >
            <i className='ri-tree-line' />
          </Avatar>
          <Box>
            <Typography variant='subtitle2'>{tree.species.localName}</Typography>
            <Typography variant='caption' color='text.secondary' display='block'>
              {tree.species.scientificName}
            </Typography>
            <Typography variant='caption' sx={{ overflowWrap: 'anywhere' }}>
              {tree.treeCode}
            </Typography>
          </Box>
        </Stack>
      )
    },
    {
      id: 'area',
      header: 'Kawasan & Koordinat',
      cell: tree => (
        <Box>
          <Typography variant='body2'>{tree.area.name}</Typography>
          <Typography variant='caption' color='text.secondary'>
            {tree.latitude !== null && tree.longitude !== null
              ? `${tree.latitude.toFixed(6)}, ${tree.longitude.toFixed(6)}`
              : 'Koordinat belum tersedia'}
          </Typography>
        </Box>
      )
    },
    {
      id: 'price',
      header: 'Harga Adopsi',
      cell: tree => <Typography variant='body2'>{formatPrice(tree.adoption_price)}</Typography>
    },
    {
      id: 'health',
      header: 'Kondisi',
      cell: tree => (
        <Box>
          <Typography variant='body2'>{healthLabels[tree.healthStatus] ?? tree.healthStatus}</Typography>
          <Typography variant='caption' color='text.secondary'>
            Diameter {tree.dbh_cm ?? '—'} cm · Tinggi {tree.height_m ?? '—'} m
          </Typography>
        </Box>
      )
    },
    {
      id: 'status',
      header: 'Status',
      cell: tree => (
        <Stack alignItems='flex-start' spacing={1}>
          <StatusChip
            label={adoptionLabels[tree.adoptionStatus] ?? tree.adoptionStatus}
            tone={
              tree.adoptionStatus === 'ELIGIBLE' ? 'success' : tree.adoptionStatus === 'ADOPTED' ? 'info' : 'neutral'
            }
          />
          <Typography variant='caption'>
            {tree.verificationStatus === 'VERIFIED' ? 'Terverifikasi' : 'Menunggu Review'} ·{' '}
            {tree.publicationStatus === 'PUBLISHED' ? 'Publik' : 'Draft'}
          </Typography>
        </Stack>
      )
    },
    {
      id: 'actions',
      header: 'Aksi',
      align: 'right',
      cell: tree => (
        <Stack direction='row' justifyContent='flex-end'>
          <Tooltip title='Detail / Review'>
            <IconButton
              aria-label={`Detail ${tree.treeCode}`}
              onClick={() => {
                page.setSelectedId(tree.id)
                reviewForm.reset({ notes: '' })
                page.setFeedback(null)
              }}
            >
              <i className='ri-information-line' />
            </IconButton>
          </Tooltip>
          {page.canCreate && (
            <>
              <Tooltip title='Edit pohon'>
                <span>
                  <IconButton
                    aria-label={`Edit ${tree.treeCode}`}
                    disabled={page.pending || ['RESERVED', 'ADOPTED'].includes(tree.adoptionStatus)}
                    onClick={() => page.openEdit(tree.id)}
                  >
                    <i className='ri-edit-line' />
                  </IconButton>
                </span>
              </Tooltip>
              <Tooltip title='Hapus pohon draft'>
                <span>
                  <IconButton
                    color='error'
                    aria-label={`Hapus ${tree.treeCode}`}
                    disabled={
                      page.pending ||
                      tree.publicationStatus === 'PUBLISHED' ||
                      ['RESERVED', 'ADOPTED'].includes(tree.adoptionStatus)
                    }
                    onClick={() => {
                      page.setFeedback(null)
                      page.setDeleteId(tree.id)
                    }}
                  >
                    <i className='ri-delete-bin-line' />
                  </IconButton>
                </span>
              </Tooltip>
            </>
          )}
        </Stack>
      )
    }
  ]
  if (page.session.isError) return <Alert severity='error'>{treeError(page.session.error)}</Alert>
  return (
    <Stack spacing={3}>
      <Stack direction='row' justifyContent='space-between' alignItems='center' gap={2} flexWrap='wrap'>
        <Box>
          <Typography variant='h5'>Inventaris & Review Pohon</Typography>
          <Typography variant='body2' color='text.secondary'>
            Kelola titik lokasi, foto, harga adopsi, dan verifikasi pohon kawasan.
          </Typography>
        </Box>
        <Stack direction='row' spacing={1} alignItems='center' flexWrap='wrap'>
          <Button
            variant='outlined'
            size='small'
            onClick={page.exportCsv}
            sx={headerButtonSx}
          >
            Ekspor CSV
          </Button>
          {page.canCreate && (
            <Button
              variant='contained'
              size='small'
              onClick={() => router.push('/dashboard/trees/create')}
              sx={headerButtonSx}
            >
              + Daftarkan Pohon
            </Button>
          )}
        </Stack>
      </Stack>
      {page.feedback && (
        <Alert severity={page.feedback.severity} onClose={() => page.setFeedback(null)}>
          {page.feedback.message}
        </Alert>
      )}
      {page.profile && !page.canRead && <Alert severity='warning'>Anda tidak memiliki akses inventaris pohon.</Alert>}
      <Card>
        <Box sx={{ p: 3, display: 'flex', gap: 2, flexWrap: 'wrap', alignItems: 'center' }}>
          <TextField
            size='small'
            label='Cari kode, spesies, kawasan'
            value={page.search}
            onChange={event => page.setSearch(event.target.value)}
            sx={{ flex: '1 1 260px', minWidth: 220 }}
          />
          <TextField
            select
            size='small'
            label='Kawasan'
            value={page.areaFilter}
            onChange={event => page.setAreaFilter(event.target.value)}
            sx={{ minWidth: 200, flex: '0 1 240px' }}
          >
            <MenuItem value='ALL'>Semua Kawasan</MenuItem>
            {page.areaOptions.map(area => (
              <MenuItem key={area.id} value={area.id}>
                {area.name}
              </MenuItem>
            ))}
          </TextField>
          <TextField
            select
            size='small'
            label='Spesies Pohon'
            value={page.speciesFilter}
            onChange={event => page.setSpeciesFilter(event.target.value)}
            sx={{ minWidth: 240, flex: '1 1 260px' }}
          >
            <MenuItem value='ALL'>Semua Spesies</MenuItem>
            {page.speciesOptions.map(species => (
              <MenuItem key={species.id} value={species.id}>
                {species.name}
              </MenuItem>
            ))}
          </TextField>
          <TextField
            select
            size='small'
            label='Kondisi'
            value={page.healthFilter}
            onChange={event => page.setHealthFilter(event.target.value)}
            sx={{ minWidth: 180 }}
          >
            <MenuItem value='ALL'>Semua Kondisi</MenuItem>
            {Object.entries(healthLabels).map(([value, label]) => (
              <MenuItem key={value} value={value}>
                {label}
              </MenuItem>
            ))}
          </TextField>
          <TextField
            select
            size='small'
            label='Status'
            value={page.status}
            onChange={event => page.setStatus(event.target.value)}
            sx={{ minWidth: 190 }}
          >
            <MenuItem value='ALL'>Semua Status</MenuItem>
            <MenuItem value='PENDING'>Menunggu Review</MenuItem>
            {Object.entries(adoptionLabels).map(([value, label]) => (
              <MenuItem key={value} value={value}>
                {label}
              </MenuItem>
            ))}
          </TextField>
          <Button
            variant='text'
            size='small'
            onClick={page.resetFilters}
            sx={{ textTransform: 'none', color: 'text.secondary' }}
          >
            Reset Filter
          </Button>
        </Box>
        <DataTable
          rows={page.rows}
          columns={columns}
          getRowId={tree => tree.id}
          loading={!page.profile || (page.canRead && page.trees.isPending)}
          error={page.trees.isError ? treeError(page.trees.error) : null}
          emptyMessage='Belum ada pohon yang sesuai.'
          ariaLabel='Inventaris pohon'
        />
        {!page.trees.isError && page.profile && !page.trees.isPending && page.filteredTotal > 0 && (
          <TablePagination
            component='div'
            count={page.filteredTotal}
            page={page.page}
            rowsPerPage={page.rowsPerPage}
            rowsPerPageOptions={[10, 25, 50, 100]}
            onPageChange={(_, index) => page.setPage(index)}
            onRowsPerPageChange={event => page.setRowsPerPage(Number(event.target.value))}
            labelRowsPerPage='Baris per halaman'
            labelDisplayedRows={({ from, to, count }) => `${from}–${to} dari ${count}`}
          />
        )}
        {page.trees.isError && (
          <Button sx={{ m: 2 }} onClick={() => void page.trees.refetch()}>
            Coba Lagi
          </Button>
        )}
      </Card>
      {page.formOpen && (
        <TreeFormDialog
          open
          tree={page.formTree}
          onClose={page.closeForm}
          onSaved={() =>
            page.setFeedback({
              severity: 'success',
              message: 'Pohon disimpan dan titiknya tersedia di WebGIS kawasan.'
            })
          }
        />
      )}
      <Dialog
        open={Boolean(selected)}
        onClose={page.pending ? undefined : () => page.setSelectedId(null)}
        maxWidth='sm'
        fullWidth
      >
        <DialogTitle>Detail & Review Pohon</DialogTitle>
        <DialogContent dividers>
          {selected && (
            <Stack spacing={2}>
              {page.feedback?.severity === 'error' && <Alert severity='error'>{page.feedback.message}</Alert>}
              {selected.photo_url ? (
                <Box
                  component='img'
                  src={selected.photo_url}
                  alt={`Foto ${selected.species.localName}`}
                  sx={{ width: '100%', height: 240, objectFit: 'cover', borderRadius: 1 }}
                />
              ) : (
                <Alert severity='info'>Foto pohon belum diunggah.</Alert>
              )}
              <Typography variant='h6'>{selected.species.localName}</Typography>
              <Typography variant='body2'>
                {selected.treeCode} · {selected.area.name}
              </Typography>
              <Typography variant='body2'>Harga adopsi: {formatPrice(selected.adoption_price)}</Typography>
              <Typography variant='body2'>
                Koordinat: {selected.latitude ?? '—'}, {selected.longitude ?? '—'}
              </Typography>
              <Typography variant='body2'>Barcode: {selected.barcodeUid ?? 'Belum tersedia'}</Typography>
              <Typography variant='body2'>
                Kondisi: {healthLabels[selected.healthStatus] ?? selected.healthStatus} ·{' '}
                {adoptionLabels[selected.adoptionStatus]}
              </Typography>
              {page.canReview && (
                <>
                  <TextField
                    label='Catatan keputusan (minimal 5 karakter)'
                    multiline
                    minRows={2}
                    {...reviewForm.register('notes')}
                    error={Boolean(reviewForm.formState.errors.notes)}
                    helperText={reviewForm.formState.errors.notes?.message}
                  />
                  <Stack direction='row' spacing={1}>
                    <Button
                      disabled={page.pending || ['ADOPTED', 'RESERVED'].includes(selected.adoptionStatus)}
                      onClick={reviewForm.handleSubmit(values =>
                        page.run(
                          () => page.review.mutateAsync({ id: selected.id, decision: 'APPROVED', notes: values.notes }),
                          'Review disetujui.'
                        )
                      )}
                    >
                      Setujui
                    </Button>
                    <Button
                      color='warning'
                      disabled={page.pending || ['ADOPTED', 'RESERVED'].includes(selected.adoptionStatus)}
                      onClick={reviewForm.handleSubmit(values =>
                        page.run(
                          () =>
                            page.review.mutateAsync({
                              id: selected.id,
                              decision: 'REVISION_REQUIRED',
                              notes: values.notes
                            }),
                          'Revisi diminta.'
                        )
                      )}
                    >
                      Minta Revisi
                    </Button>
                  </Stack>
                  <Button
                    variant='outlined'
                    disabled={
                      page.pending ||
                      selected.verificationStatus !== 'VERIFIED' ||
                      ['ADOPTED', 'RESERVED'].includes(selected.adoptionStatus)
                    }
                    onClick={() => void page.run(() => page.publish.mutateAsync(selected.id), 'Pohon dipublikasikan.')}
                  >
                    Publikasikan Pohon
                  </Button>
                </>
              )}
              {page.canAvailability && (
                <Stack direction='row' spacing={1}>
                  <Button
                    disabled={page.pending || ['ADOPTED', 'RESERVED'].includes(selected.adoptionStatus)}
                    onClick={() =>
                      void page.run(
                        () => page.availability.mutateAsync({ id: selected.id, status: 'ELIGIBLE' }),
                        'Ketersediaan diperbarui.'
                      )
                    }
                  >
                    Siap Adopsi
                  </Button>
                  <Button
                    color='warning'
                    disabled={page.pending || ['ADOPTED', 'RESERVED'].includes(selected.adoptionStatus)}
                    onClick={() =>
                      void page.run(
                        () => page.availability.mutateAsync({ id: selected.id, status: 'UNAVAILABLE' }),
                        'Ketersediaan diperbarui.'
                      )
                    }
                  >
                    Nonaktifkan Adopsi
                  </Button>
                </Stack>
              )}
            </Stack>
          )}
        </DialogContent>
        <DialogActions>
          <Button disabled={page.pending} onClick={() => page.setSelectedId(null)}>
            Tutup
          </Button>
        </DialogActions>
      </Dialog>
      <Dialog
        open={Boolean(page.deleteItem)}
        onClose={page.pending ? undefined : () => page.setDeleteId(null)}
        maxWidth='xs'
        fullWidth
      >
        <DialogTitle>Hapus Pohon Draft?</DialogTitle>
        <DialogContent>
          <Stack spacing={2}>
            {page.feedback?.severity === 'error' && <Alert severity='error'>{page.feedback.message}</Alert>}
            <Typography>
              {page.deleteItem?.treeCode} dan fotonya akan dihapus. Pohon dengan riwayat pengukuran, penugasan, insiden,
              atau transaksi tidak dapat dihapus.
            </Typography>
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button disabled={page.pending} onClick={() => page.setDeleteId(null)}>
            Batal
          </Button>
          <Button color='error' variant='contained' disabled={page.pending} onClick={() => void page.deleteTree()}>
            Hapus Pohon
          </Button>
        </DialogActions>
      </Dialog>
    </Stack>
  )
}
