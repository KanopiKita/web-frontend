'use client'

import Button from '@mui/material/Button'
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import CardHeader from '@mui/material/CardHeader'
import Divider from '@mui/material/Divider'
import Stack from '@mui/material/Stack'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'

import type { ManualPaymentCardProps } from '../types'

const ManualPaymentCard = ({ form, onSubmit, pending }: ManualPaymentCardProps) => {
  const {
    register,
    formState: { errors }
  } = form

  return (
    <Card sx={{ borderRadius: '16px', border: '1px solid #DFE7E0' }}>
      <CardHeader
        title={
          <Typography variant='h6' sx={{ fontWeight: 700 }}>
            Konfirmasi Pembayaran Manual
          </Typography>
        }
      />
      <CardContent>
        <Typography variant='caption' sx={{ color: 'text.secondary', display: 'block', mb: 2 }}>
          Konfirmasi pelunasan transaksi adopsi pohon untuk menerbitkan sertifikat secara otomatis:
        </Typography>
        <Stack component='form' spacing={1.75} onSubmit={onSubmit}>
          <TextField
            size='small'
            fullWidth
            label='Nomor Order Adopsi (Order No)'
            placeholder='Contoh: ORD-KNP-2026-0001'
            error={Boolean(errors.orderNo)}
            helperText={errors.orderNo?.message}
            {...register('orderNo')}
          />
          <Divider />
          <Button
            type='submit'
            variant='contained'
            disabled={pending}
            sx={{ bgcolor: '#176B4D', color: '#ffffff', fontWeight: 600 }}
          >
            {pending ? 'Menyimpan...' : 'Konfirmasi Lunas'}
          </Button>
        </Stack>
      </CardContent>
    </Card>
  )
}

export default ManualPaymentCard
