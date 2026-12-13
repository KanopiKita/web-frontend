'use client'

import { useState } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import {
  Alert,
  Button,
  CircularProgress,
  Dialog,
  DialogContent,
  DialogTitle,
  MenuItem,
  Stack,
  TextField
} from '@mui/material'
import { useDuitkuCheckout, usePaymentMethods } from '../hooks/usePaymentGateway'
import { paymentError } from '../errors'
import { checkoutSchema } from '../schemas'
import type { CheckoutFormValues, DuitkuCheckoutProps } from '../types'

export default function DuitkuCheckout({ orderNo }: DuitkuCheckoutProps) {
  const [open, setOpen] = useState(false)
  const checkout = useDuitkuCheckout(orderNo)
  const methods = usePaymentMethods(orderNo, open)
  const { control, handleSubmit } = useForm<CheckoutFormValues>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: { paymentMethod: '' }
  })

  return (
    <>
      <Button variant='contained' size='small' onClick={() => setOpen(true)}>
        Bayar via Duitku
      </Button>
      <Dialog
        open={open}
        onClose={() => {
          if (!checkout.isPending) setOpen(false)
        }}
        fullWidth
        maxWidth='sm'
      >
        <DialogTitle>Pembayaran {orderNo}</DialogTitle>
        <DialogContent>
          <Stack
            spacing={3}
            component='form'
            sx={{ pt: 2 }}
            onSubmit={handleSubmit(values =>
              checkout.mutate(values.paymentMethod, {
                onSuccess: payment => {
                  window.location.assign(payment.paymentUrl)
                }
              })
            )}
          >
            <Alert severity='info'>
              Status lunas diperbarui setelah konfirmasi dari Duitku. Segarkan riwayat order setelah kembali.
            </Alert>
            {methods.isPending ? (
              <CircularProgress aria-label='Memuat metode pembayaran' />
            ) : methods.isError ? (
              <Alert severity='error' action={<Button onClick={() => void methods.refetch()}>Coba lagi</Button>}>
                {paymentError(methods.error)}
              </Alert>
            ) : !methods.data?.length ? (
              <Alert severity='warning'>Belum ada metode pembayaran aktif untuk merchant ini.</Alert>
            ) : (
              <Controller
                name='paymentMethod'
                control={control}
                render={({ field, fieldState }) => (
                  <TextField
                    {...field}
                    select
                    label='Metode pembayaran'
                    error={!!fieldState.error}
                    helperText={fieldState.error?.message}
                  >
                    {methods.data.map(method => (
                      <MenuItem key={method.paymentMethod} value={method.paymentMethod}>
                        {method.paymentName} · Biaya Rp{Number(method.totalFee).toLocaleString('id-ID')}
                      </MenuItem>
                    ))}
                  </TextField>
                )}
              />
            )}
            {checkout.isError && <Alert severity='error'>{paymentError(checkout.error)}</Alert>}
            <Button type='submit' variant='contained' disabled={checkout.isPending || !methods.data?.length}>
              {checkout.isPending ? 'Menyiapkan pembayaran...' : 'Lanjut ke Duitku'}
            </Button>
            <Button disabled={checkout.isPending} onClick={() => setOpen(false)}>
              Tutup
            </Button>
          </Stack>
        </DialogContent>
      </Dialog>
    </>
  )
}
