'use client'

import { useEffect } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  CardHeader,
  CircularProgress,
  FormControlLabel,
  MenuItem,
  Stack,
  Switch,
  TextField,
  Typography
} from '@mui/material'
import { usePaymentGateway } from '../hooks/usePaymentGateway'
import { gatewaySchema } from '../schemas'
import { gatewayDefaults } from '../lib'
import { paymentError } from '../errors'
import type { GatewayFormValues } from '../types'

export default function PaymentGatewayPage() {
  const { config, documents, save, upload, remove, download } = usePaymentGateway()
  const {
    register,
    control,
    reset,
    handleSubmit,
    formState: { errors }
  } = useForm<GatewayFormValues>({
    resolver: zodResolver(gatewaySchema),
    defaultValues: gatewayDefaults
  })

  useEffect(() => {
    if (config.data) reset({ ...config.data, apiKey: '' })
  }, [config.data, reset])

  return (
    <Stack spacing={4}>
      <Typography variant='h5'>Payment Gateway — Duitku</Typography>
      <Alert severity='info'>
        Gunakan kredensial sandbox untuk pengujian. API key dan dokumen disimpan terenkripsi; API key tidak ditampilkan
        kembali. URL kembali bukan bukti pembayaran lunas.
      </Alert>
      {config.isPending ? (
        <CircularProgress aria-label='Memuat konfigurasi' />
      ) : config.isError ? (
        <Alert severity='error' action={<Button onClick={() => void config.refetch()}>Coba lagi</Button>}>
          {paymentError(config.error)}
        </Alert>
      ) : (
        <Card>
          <CardHeader
            title='Konfigurasi Merchant'
            subheader={
              config.data
                ? `Terakhir diperbarui: ${new Date(config.data.updatedAt).toLocaleString('id-ID')}`
                : 'Belum ada konfigurasi Duitku. Isi kredensial untuk memulai.'
            }
          />
          <CardContent>
            <Stack
              component='form'
              spacing={3}
              onSubmit={handleSubmit(values =>
                save.mutate(values, { onSuccess: () => reset({ ...values, apiKey: '' }) })
              )}
            >
              <Controller
                name='enabled'
                control={control}
                render={({ field }) => (
                  <FormControlLabel
                    control={<Switch checked={field.value} onChange={(_, checked) => field.onChange(checked)} />}
                    label='Aktifkan pembayaran Duitku'
                  />
                )}
              />
              <Controller
                name='environment'
                control={control}
                render={({ field }) => (
                  <TextField {...field} select label='Environment'>
                    <MenuItem value='sandbox'>Sandbox (uji coba)</MenuItem>
                    <MenuItem value='production'>Production (uang sungguhan)</MenuItem>
                  </TextField>
                )}
              />
              <TextField
                label='Merchant Code'
                {...register('merchantCode')}
                error={!!errors.merchantCode}
                helperText={errors.merchantCode?.message}
              />
              <TextField
                label='API Key'
                type='password'
                autoComplete='new-password'
                {...register('apiKey')}
                error={!!errors.apiKey}
                helperText={
                  errors.apiKey?.message ||
                  (config.data?.hasApiKey
                    ? 'Sudah tersimpan. Kosongkan jika tidak diganti; isi ulang jika merchant/environment berubah.'
                    : 'Wajib diisi saat konfigurasi pertama.')
                }
              />
              <TextField
                label='Callback URL (backend publik)'
                placeholder='https://api.domain-anda.id/v1/webhooks/payments/duitku'
                {...register('callbackUrl')}
                error={!!errors.callbackUrl}
                helperText={errors.callbackUrl?.message || 'Harus dapat diakses Duitku melalui HTTPS.'}
              />
              <TextField
                label='Return URL (halaman setelah pembayaran)'
                {...register('returnUrl')}
                error={!!errors.returnUrl}
                helperText={errors.returnUrl?.message}
              />
              {save.isError && <Alert severity='error'>{paymentError(save.error)}</Alert>}
              {save.isSuccess && (
                <Alert severity='success'>Konfigurasi tersimpan. Kredensial belum diuji dengan transaksi Duitku.</Alert>
              )}
              <Button type='submit' variant='contained' disabled={save.isPending}>
                {save.isPending ? 'Menyimpan...' : 'Simpan Konfigurasi'}
              </Button>
            </Stack>
          </CardContent>
        </Card>
      )}
      <Card>
        <CardHeader
          title='Dokumen Payment Gateway'
          subheader='Dokumen merchant, perjanjian, atau pendukung. PDF/JPG/PNG maksimal 5 MB per dokumen; akses terbatas admin platform.'
        />
        <CardContent>
          <Stack spacing={3}>
            <Button component='label' variant='outlined' disabled={upload.isPending}>
              {upload.isPending ? 'Mengunggah...' : 'Unggah Dokumen'}
              <input
                hidden
                type='file'
                accept='.pdf,.png,.jpg,.jpeg'
                onChange={event => {
                  const file = event.target.files?.[0]

                  if (file) upload.mutate(file)
                  event.target.value = ''
                }}
              />
            </Button>
            {[upload.error, remove.error, download.error].filter(Boolean).map((error, index) => (
              <Alert severity='error' key={index}>
                {paymentError(error)}
              </Alert>
            ))}
            {documents.isPending ? (
              <CircularProgress aria-label='Memuat dokumen' />
            ) : documents.isError ? (
              <Alert severity='error' action={<Button onClick={() => void documents.refetch()}>Coba lagi</Button>}>
                {paymentError(documents.error)}
              </Alert>
            ) : !documents.data?.length ? (
              <Typography color='text.secondary'>Belum ada dokumen.</Typography>
            ) : (
              documents.data.map(doc => (
                <Box key={doc.id} sx={{ display: 'flex', gap: 2, alignItems: 'center', flexWrap: 'wrap' }}>
                  <Box sx={{ flexGrow: 1 }}>
                    <Typography>{doc.name}</Typography>
                    <Typography variant='caption'>
                      {Math.ceil(doc.size / 1024)} KB · {new Date(doc.createdAt).toLocaleDateString('id-ID')}
                    </Typography>
                  </Box>
                  <Button disabled={download.isPending} onClick={() => download.mutate(doc.id)}>
                    Unduh
                  </Button>
                  <Button
                    color='error'
                    disabled={remove.isPending}
                    onClick={() => {
                      if (window.confirm(`Hapus dokumen ${doc.name}?`)) remove.mutate(doc.id)
                    }}
                  >
                    Hapus
                  </Button>
                </Box>
              ))
            )}
          </Stack>
        </CardContent>
      </Card>
    </Stack>
  )
}
