'use client'

import Box from '@mui/material/Box'
import Chip from '@mui/material/Chip'
import IconButton from '@mui/material/IconButton'
import Tooltip from '@mui/material/Tooltip'
import Typography from '@mui/material/Typography'

import Can from '@/features/access/components/Can'
import DataTable from '@/components/ui/DataTable'
import { IUCN_BADGE } from '../lib'
import type { SpeciesDto, SpeciesTableProps } from '../types'

export default function SpeciesTable({ rows, loading, error, onEdit, onImage, onDelete }: SpeciesTableProps) {
  return (
    <DataTable
      rows={rows}
      loading={loading}
      error={error}
      getRowId={row => row.id}
      emptyMessage='Belum ada spesies yang sesuai.'
      ariaLabel='Katalog master spesies'
      minWidth={980}
      columns={[
        {
          id: 'localName',
          header: 'Nama Lokal',
          cell: (row: SpeciesDto) => (
            <Typography variant='body2' sx={{ fontWeight: 700, color: 'text.primary' }}>
              {row.localName}
            </Typography>
          )
        },
        {
          id: 'scientificName',
          header: 'Nama Ilmiah (Latin)',
          cell: (row: SpeciesDto) => (
            <Typography variant='body2' sx={{ fontStyle: 'italic', color: '#176B4D', fontWeight: 600 }}>
              {row.scientificName}
            </Typography>
          )
        },
        {
          id: 'image',
          header: 'Gambar',
          cell: (row: SpeciesDto) =>
            row.image_url ? (
              <Box
                component='img'
                src={row.image_url}
                alt={row.localName}
                sx={{
                  width: 56,
                  height: 56,
                  objectFit: 'cover',
                  borderRadius: 1.5,
                  border: '1px solid',
                  borderColor: 'divider'
                }}
              />
            ) : (
              <Box
                sx={{
                  width: 56,
                  height: 56,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  borderRadius: 1.5,
                  bgcolor: 'action.hover',
                  color: 'text.disabled'
                }}
              >
                <i className='ri-image-line' style={{ fontSize: '1.3rem' }} />
              </Box>
            )
        },
        {
          id: 'family',
          header: 'Famili Botani',
          cell: (row: SpeciesDto) => row.family || '-'
        },
        {
          id: 'native',
          header: 'Asal Ekosistem',
          cell: (row: SpeciesDto) =>
            row.native ? (
              <Chip
                label='Endemik / Native'
                size='small'
                sx={{ bgcolor: '#E7F3EC', color: '#176B4D', fontWeight: 600 }}
              />
            ) : (
              <Chip
                label='Introduksi / Non-Native'
                size='small'
                sx={{ bgcolor: '#F0F0F0', color: 'text.secondary', fontWeight: 600 }}
              />
            )
        },
        {
          id: 'iucn',
          header: 'Status Konservasi IUCN',
          cell: (row: SpeciesDto) => {
            const iucn = IUCN_BADGE[row.iucnStatus || 'LC'] || IUCN_BADGE.LC

            return <Chip label={iucn.label} size='small' sx={{ bgcolor: iucn.bg, color: iucn.color, fontWeight: 600 }} />
          }
        },
        {
          id: 'actions',
          header: 'Aksi',
          align: 'right',
          cell: (row: SpeciesDto) => (
            <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 0.5 }}>
              <Can permission='species.update'>
                <Tooltip title='Edit spesies'>
                  <IconButton size='small' onClick={() => onEdit(row)}>
                    <i className='ri-edit-line' />
                  </IconButton>
                </Tooltip>
                <Tooltip title='Atur gambar spesies'>
                  <IconButton size='small' onClick={() => onImage(row)}>
                    <i className='ri-image-edit-line' />
                  </IconButton>
                </Tooltip>
              </Can>
              <Can permission='species.delete'>
                <Tooltip title='Hapus / nonaktifkan spesies'>
                  <IconButton size='small' color='error' onClick={() => onDelete(row)}>
                    <i className='ri-delete-bin-line' />
                  </IconButton>
                </Tooltip>
              </Can>
            </Box>
          )
        }
      ]}
    />
  )
}
