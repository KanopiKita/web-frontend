'use client'

import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'

import AdoptionOrdersTable from '../components/AdoptionOrdersTable'
import CreateAdoptionOrderDialog from '../components/CreateAdoptionOrderDialog'
import { useAdoptionsPage } from '../hooks/useAdoptionsPage'

export default function AdoptionsPage() {
  const page = useAdoptionsPage()

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 6, maxWidth: '100%' }}>
      {/* Page Header */}
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 2
        }}
      >
        <Box sx={{ flex: '1 1 300px', minWidth: 0 }}>
          <Typography variant='h5' sx={{ fontWeight: 700, color: 'text.primary' }}>
            Transaksi & Rekonsiliasi Adopsi
          </Typography>
          <Typography variant='body2' sx={{ color: 'text.secondary', mt: 0.5 }}>
            Daftar transaksi adopsi pohon, pemesanan kontribusi, rekonsiliasi pembayaran, dan
            penerbitan sertifikat digital.
          </Typography>
        </Box>
        <Box sx={{ display: 'flex', gap: 1.5, flexWrap: 'wrap' }}>
          <Button
            variant='outlined'
            startIcon={<i className='ri-file-download-line' />}
            onClick={page.exportFinanceCsv}
            sx={{ borderColor: '#176B4D', color: '#176B4D', fontWeight: 600 }}
          >
            Ekspor Rekap Keuangan (CSV)
          </Button>
          {page.canOrder && <Button
            variant='contained'
            startIcon={<i className='ri-add-line' />}
            onClick={page.openCreateOrder}
            sx={{ bgcolor: '#176B4D', color: '#ffffff', fontWeight: 600 }}
          >
            Buat Order Adopsi Baru
          </Button>}
        </Box>
      </Box>

      {page.feedback && (
        <Alert severity={page.feedback.type} onClose={page.clearFeedback} sx={{ borderRadius: '12px' }}>
          {page.feedback.message}
        </Alert>
      )}

      {/* Orders Table */}
      <AdoptionOrdersTable
        rows={page.rows}
        loading={page.loading}
        canOrder={page.canOrder}
        canReconcile={page.canReconcile}
        submitting={page.submitting}
        onReconcile={page.reconcileOrder}
      />

      {/* Modal Buat Order Adopsi Baru */}
      <CreateAdoptionOrderDialog
        open={page.createOrderOpen}
        packages={page.packages}
        trees={page.eligibleTrees}
        form={page.form}
        submitting={page.submitting}
        onClose={page.closeCreateOrder}
        onSubmit={page.submitCreateOrder}
      />
    </Box>
  )
}
