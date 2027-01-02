'use client'

import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'

import { DataTable, StatusChip } from '@/components/ui'
import type { DataTableColumn } from '@/components/ui'

import { getSeverityMeta, getTriageMeta } from '../lib'
import type { IncidentRow, IncidentsTableProps } from '../types'

const IncidentsTable = ({ rows, loading, error, onTriage }: IncidentsTableProps) => {
  const columns: DataTableColumn<IncidentRow>[] = [
    {
      id: 'ticket',
      header: 'Tiket & Tanggal',
      cell: row => (
        <Box>
          <Typography variant='body2' sx={{ fontWeight: 700, color: '#D94B4B' }}>
            {row.ticketCode}
          </Typography>
          <Typography variant='caption' sx={{ color: 'text.secondary' }}>
            {row.reportedAt}
          </Typography>
        </Box>
      )
    },
    {
      id: 'tree',
      header: 'Pohon & Kawasan',
      cell: row => (
        <Box>
          <Typography variant='body2' sx={{ fontWeight: 700, color: '#176B4D' }}>
            {row.treeCode}
          </Typography>
          <Typography variant='caption' sx={{ color: 'text.secondary' }}>
            {row.area}
          </Typography>
        </Box>
      )
    },
    {
      id: 'description',
      header: 'Deskripsi',
      width: 280,
      cell: row => <Typography variant='body2'>{row.description}</Typography>
    },
    {
      id: 'reporter',
      header: 'Pelapor & Severity',
      cell: row => {
        const severity = getSeverityMeta(row.severity)

        return (
          <Box>
            <Typography variant='body2'>{row.reportedBy}</Typography>
            <Box sx={{ mt: 0.5 }}>
              <StatusChip label={severity.label} tone={severity.tone} />
            </Box>
          </Box>
        )
      }
    },
    {
      id: 'triage',
      header: 'Status Triage',
      cell: row => {
        const triage = getTriageMeta(row.triageStatus)

        return <StatusChip label={triage.label} tone={triage.tone} />
      }
    },
    {
      id: 'actions',
      header: 'Tindakan',
      align: 'right',
      cell: row => (
        <Button
          variant='contained'
          size='small'
          onClick={() => onTriage(row)}
          sx={{
            bgcolor: '#176B4D',
            textTransform: 'none',
            fontWeight: 600,
            '&:hover': { bgcolor: '#104D39' }
          }}
        >
          {row.triageStatus === 'RESOLVED' ? 'Lihat Detail' : 'Proses Triage'}
        </Button>
      )
    }
  ]

  return (
    <DataTable
      rows={rows}
      columns={columns}
      getRowId={row => row.id}
      loading={loading}
      error={error}
      emptyMessage='Tidak ada tiket insiden aktif.'
      ariaLabel='Daftar insiden'
    />
  )
}

export default IncidentsTable
