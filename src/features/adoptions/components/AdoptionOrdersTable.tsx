'use client'

import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Card from '@mui/material/Card'
import CardHeader from '@mui/material/CardHeader'
import Chip from '@mui/material/Chip'
import CircularProgress from '@mui/material/CircularProgress'
import Table from '@mui/material/Table'
import TableBody from '@mui/material/TableBody'
import TableCell from '@mui/material/TableCell'
import TableContainer from '@mui/material/TableContainer'
import TableHead from '@mui/material/TableHead'
import TableRow from '@mui/material/TableRow'
import Typography from '@mui/material/Typography'

import DuitkuCheckout from '@/features/payment-gateway/components/DuitkuCheckout'

import type { AdoptionOrdersTableProps } from '../types'

export default function AdoptionOrdersTable({
  rows,
  loading,
  canOrder,
  canReconcile,
  submitting,
  onReconcile
}: AdoptionOrdersTableProps) {
  return (
    <Card sx={{ borderRadius: '16px', border: '1px solid #DFE7E0' }}>
      <CardHeader
        title={
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <Typography variant='h6' sx={{ fontWeight: 700 }}>
              Riwayat Order Adopsi & Rekonsiliasi
            </Typography>
            <Chip
              label={`${rows.length} Transaksi Tercatat`}
              size='small'
              sx={{ bgcolor: '#E8F2FA', color: '#3478C0', fontWeight: 700 }}
            />
          </Box>
        }
      />
      <TableContainer>
        <Table sx={{ minWidth: 700 }}>
          <TableHead>
            <TableRow>
              <TableCell>Order ID & Tanggal</TableCell>
              <TableCell>Nama Adopter</TableCell>
              <TableCell>Pohon & Kawasan</TableCell>
              <TableCell>Nominal & Gateway</TableCell>
              <TableCell>Status Pembayaran</TableCell>
              <TableCell align='right'>Sertifikat / Rekonsiliasi</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={6} align='center' sx={{ py: 6 }}>
                  <CircularProgress size={32} sx={{ color: '#176B4D', mb: 1 }} />
                  <Typography variant='body2' sx={{ color: 'text.secondary' }}>
                    Memuat transaksi adopsi...
                  </Typography>
                </TableCell>
              </TableRow>
            ) : rows.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6}>Belum ada transaksi adopsi tersimpan.</TableCell>
              </TableRow>
            ) : (
              rows.map(order => (
                <TableRow key={order.orderId} hover>
                  <TableCell>
                    <Typography variant='body2' sx={{ fontWeight: 700, color: '#176B4D' }}>
                      {order.orderId}
                    </Typography>
                    <Typography variant='caption' sx={{ color: 'text.secondary' }}>
                      {order.date}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Typography variant='body2' sx={{ fontWeight: 600, color: 'text.primary' }}>
                      {order.adopterName}
                    </Typography>
                    <Chip
                      label={order.adopterType}
                      size='small'
                      sx={{ fontSize: '0.65rem', height: 20, bgcolor: '#F0F0F0' }}
                    />
                  </TableCell>
                  <TableCell>
                    <Typography variant='body2' sx={{ fontWeight: 600 }}>
                      {order.treeCode}
                    </Typography>
                    <Typography variant='caption' sx={{ color: 'text.secondary' }}>
                      {order.area}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Typography variant='body2' sx={{ fontWeight: 700, color: 'text.primary' }}>
                      {order.amount}
                    </Typography>
                    <Typography variant='caption' sx={{ color: 'text.secondary' }}>
                      {order.gateway}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    {order.status === 'PAID' ? (
                      <Chip
                        label='Lunas (Verified)'
                        size='small'
                        sx={{ bgcolor: '#E7F3EC', color: '#21865B', fontWeight: 700 }}
                      />
                    ) : (
                      <Chip
                        label='Menunggu Bayar (Reserved)'
                        size='small'
                        sx={{ bgcolor: '#FEF6E6', color: '#D99A25', fontWeight: 700 }}
                      />
                    )}
                  </TableCell>
                  <TableCell align='right'>
                    {order.status === 'PAID' ? (
                      <Button
                        variant='outlined'
                        size='small'
                        href='/dashboard/carbon-certificates'
                        startIcon={<i className='ri-award-line' />}
                        sx={{ borderColor: '#176B4D', color: '#176B4D', fontWeight: 600 }}
                      >
                        {order.certId}
                      </Button>
                    ) : order.status === 'PENDING' && canReconcile ? (
                      <Button
                        variant='contained'
                        size='small'
                        disabled={submitting}
                        onClick={() => onReconcile(order.orderId)}
                        sx={{ bgcolor: '#D99A25', color: '#ffffff', fontWeight: 600 }}
                      >
                        Rekonsiliasi Bayar
                      </Button>
                    ) : order.status === 'PENDING' && canOrder ? (
                      <DuitkuCheckout orderNo={order.orderId} />
                    ) : (
                      '—'
                    )}
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </TableContainer>
    </Card>
  )
}
