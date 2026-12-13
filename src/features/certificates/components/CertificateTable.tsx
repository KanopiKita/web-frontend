'use client'

import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import CircularProgress from '@mui/material/CircularProgress'
import Table from '@mui/material/Table'
import TableBody from '@mui/material/TableBody'
import TableCell from '@mui/material/TableCell'
import TableContainer from '@mui/material/TableContainer'
import TableHead from '@mui/material/TableHead'
import TableRow from '@mui/material/TableRow'
import Typography from '@mui/material/Typography'

import type { CertificateTableProps } from '../types'

export default function CertificateTable({ rows, loading, onValidate, onPreview }: CertificateTableProps) {
  return (
    <TableContainer>
      <Table sx={{ minWidth: 700 }}>
        <TableHead>
          <TableRow>
            <TableCell>Nomor Sertifikat</TableCell>
            <TableCell>Penerima Adopter</TableCell>
            <TableCell>Pohon & Kawasan</TableCell>
            <TableCell>Estimasi Serapan Karbon</TableCell>
            <TableCell>Tanggal Terbit</TableCell>
            <TableCell align='right'>Aksi & Unduh PDF</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {loading ? (
            <TableRow>
              <TableCell colSpan={6} align='center' sx={{ py: 6 }}>
                <CircularProgress size={32} sx={{ color: '#176B4D', mb: 1 }} />
                <Typography variant='body2' sx={{ color: 'text.secondary' }}>Memuat sertifikat dari backend...</Typography>
              </TableCell>
            </TableRow>
          ) : rows.length === 0 ? (
            <TableRow><TableCell colSpan={6}>Belum ada sertifikat tersimpan.</TableCell></TableRow>
          ) : (
            rows.map(certificate => (
              <TableRow key={certificate.id} hover>
                <TableCell>
                  <Typography variant='body2' sx={{ fontWeight: 700, color: '#176B4D' }}>{certificate.id}</Typography>
                </TableCell>
                <TableCell>
                  <Typography variant='body2' sx={{ fontWeight: 600 }}>{certificate.recipient}</Typography>
                </TableCell>
                <TableCell>
                  <Typography variant='body2' sx={{ fontWeight: 600 }}>
                    {certificate.treeCode} — {certificate.species}
                  </Typography>
                  <Typography variant='caption' sx={{ color: 'text.secondary' }}>{certificate.area}</Typography>
                </TableCell>
                <TableCell>
                  <Typography variant='body2' sx={{ fontWeight: 700, color: '#21865B' }}>
                    {certificate.carbonOffset}
                  </Typography>
                </TableCell>
                <TableCell><Typography variant='body2'>{certificate.issuedDate}</Typography></TableCell>
                <TableCell align='right'>
                  <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 1 }}>
                    <Button
                      variant='outlined'
                      size='small'
                      startIcon={<i className='ri-shield-check-line' />}
                      onClick={() => onValidate(certificate)}
                      sx={{ borderColor: '#176B4D', color: '#176B4D', fontWeight: 600 }}
                    >
                      Validasi
                    </Button>
                    <Button
                      variant='contained'
                      size='small'
                      startIcon={<i className='ri-file-pdf-2-line' />}
                      disabled={certificate.status !== 'issued'}
                      onClick={() => onPreview(certificate)}
                      sx={{ bgcolor: '#176B4D', color: '#ffffff', fontWeight: 600 }}
                    >
                      Cetak PDF
                    </Button>
                  </Box>
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </TableContainer>
  )
}
