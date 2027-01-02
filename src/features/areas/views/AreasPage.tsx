'use client'

import { useMemo } from 'react'
import { useRouter } from 'next/navigation'
import {
  Alert,
  Box,
  Button,
  Card,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  Stack,
  TextField,
  Tooltip,
  Typography
} from '@mui/material'

import DataTable from '@/components/ui/DataTable'
import type { DataTableColumn } from '@/components/ui/types'

import AreaFormDialog from '../components/AreaFormDialog'
import { useAreasPage } from '../hooks/useAreasPage'
import { formatHectares } from '../lib'
import { areaError } from '../errors'
import type { Area } from '../types'

const ADOPTION_LABELS: Record<string, string> = {
  UNAVAILABLE: 'Nonaktif',
  ELIGIBLE: 'Tersedia',
  RESERVED: 'Dipesan',
  ADOPTED: 'Terjual'
}

function formatRupiah(value?: string | number | null) {
  if (value == null || Number(value) <= 0) return '-'
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0
  }).format(Number(value))
}

export default function AreasPage() {
  const page = useAreasPage()
  const router = useRouter()

  const rows = useMemo(() => {
    const term = page.search.trim().toLowerCase()
    const areas = page.areas.data ?? []
    if (!term) return areas
    return areas.filter(area =>
      `${area.name} ${area.description || ''} ${area.legalStatus}`.toLowerCase().includes(term)
    )
  }, [page.areas.data, page.search])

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

  const columns: DataTableColumn<Area>[] = [
    {
      id: 'name',
      header: 'Kawasan',
      cell: area => (
        <Box>
          <Typography variant='body2' sx={{ fontWeight: 700, color: 'text.primary' }}>
            {area.name}
          </Typography>
          {area.description && (
            <Typography variant='caption' color='text.secondary' display='block'>
              {area.description}
            </Typography>
          )}
        </Box>
      )
    },
    {
      id: 'organization',
      header: 'Pengelola',
      cell: area => area.organization?.name || '-'
    },
    {
      id: 'legal',
      header: 'Legalitas',
      cell: area => (
        <Chip
          size='small'
          label={area.legalStatus === 'verified' ? 'Terverifikasi' : area.legalStatus === 'rejected' ? 'Ditolak' : 'Menunggu'}
          color={area.legalStatus === 'verified' ? 'success' : area.legalStatus === 'rejected' ? 'error' : 'default'}
          sx={{ fontWeight: 600 }}
        />
      )
    },
    {
      id: 'publication',
      header: 'Publikasi',
      cell: area => (
        <Chip
          size='small'
          label={area.publicationStatus === 'PUBLISHED' ? 'Dipublikasikan' : 'Draft'}
          color={area.publicationStatus === 'PUBLISHED' ? 'success' : 'default'}
          sx={{ fontWeight: 600 }}
        />
      )
    },
    {
      id: 'adoption',
      header: 'Adopsi Area',
      cell: area => (
        <Box>
          <Typography variant='body2'>{formatRupiah(area.adoptionPrice)}</Typography>
          <Typography variant='caption' color='text.secondary'>
            {ADOPTION_LABELS[area.adoptionStatus || 'UNAVAILABLE'] || 'Nonaktif'}
          </Typography>
        </Box>
      )
    },
    {
      id: 'hectares',
      header: 'Luas',
      cell: area => formatHectares(area.hectares)
    },
    {
      id: 'trees',
      header: 'Pohon',
      align: 'center',
      cell: area => area._count?.trees ?? 0
    },
    {
      id: 'actions',
      header: 'Aksi',
      align: 'right',
      cell: area => (
        <Stack direction='row' justifyContent='flex-end' alignItems='center'>
          <Button
            size='small'
            variant='outlined'
            onClick={() => router.push(`/dashboard/areas/${area.id}`)}
            sx={{ textTransform: 'none', fontWeight: 600 }}
          >
            Detail
          </Button>
          <Tooltip title='Edit informasi kawasan'>
            <IconButton
              size='small'
              aria-label={`Edit ${area.name}`}
              disabled={page.pending}
              onClick={() => router.push(`/dashboard/areas/${area.id}?edit=info`)}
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
      )
    }
  ]

  return (
    <Stack spacing={3}>
      <Stack direction='row' justifyContent='space-between' alignItems='center' gap={2} flexWrap='wrap'>
        <Box>
          <Typography variant='h5' sx={{ fontWeight: 700 }}>
            Kawasan & WebGIS
          </Typography>
          <Typography color='text.secondary' variant='body2'>
            Daftar kawasan yang Anda kelola. Buka halaman detail kawasan untuk mengatur peta, sub-area, harga adopsi,
            dan profil kawasan.
          </Typography>
        </Box>
        <Button
          variant='contained'
          startIcon={<i className='ri-add-line' />}
          onClick={() => page.openForm(null)}
          disabled={page.pending}
          sx={{ bgcolor: '#176B4D', '&:hover': { bgcolor: '#104D39' } }}
        >
          Tambah Kawasan
        </Button>
      </Stack>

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

      <Card sx={{ borderRadius: '16px', border: '1px solid #DFE7E0' }}>
        <Box sx={{ p: 3 }}>
          <TextField
            size='small'
            label='Cari kawasan'
            placeholder='Nama, deskripsi, atau status legalitas'
            value={page.search}
            onChange={event => page.setSearch(event.target.value)}
            sx={{ minWidth: 280, maxWidth: 420, width: '100%' }}
          />
        </Box>
        <DataTable
          rows={rows}
          columns={columns}
          getRowId={area => area.id}
          loading={page.areas.isPending}
          error={null}
          emptyMessage='Belum ada kawasan yang sesuai.'
          ariaLabel='Daftar kawasan'
          minWidth={1080}
        />
      </Card>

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
    </Stack>
  )
}
