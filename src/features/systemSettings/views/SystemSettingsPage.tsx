'use client'

import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Grid from '@mui/material/Grid'
import Typography from '@mui/material/Typography'

import { useSystemSettingsPage } from '../hooks/useSystemSettingsPage'
import ManualPaymentCard from './ManualPaymentCard'
import MapCredentialsCard from './MapCredentialsCard'
import ServiceHealthCard from './ServiceHealthCard'

const SystemSettingsPage = () => {
  const page = useSystemSettingsPage()

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 5, maxWidth: '100%' }}>
      <Box>
        <Typography variant='h5' sx={{ fontWeight: 700, color: 'text.primary' }}>
          Pengaturan Peta, Pembayaran & Sistem
        </Typography>
        <Typography variant='body2' sx={{ color: 'text.secondary', mt: 0.5 }}>
          Konfigurasi kredensial peta interaktif Mapbox, pemantauan status layanan sistem, dan konfirmasi pembayaran
          manual.
        </Typography>
      </Box>

      {page.feedback && (
        <Alert severity={page.feedback.type} onClose={page.clearFeedback} sx={{ borderRadius: '12px' }}>
          {page.feedback.message}
        </Alert>
      )}

      <Grid container spacing={5}>
        {/* Left: Mapbox GL JS Credentials */}
        <Grid size={{ xs: 12, md: 7 }}>
          <MapCredentialsCard
            form={page.mapCredentialsForm}
            tokenValid={page.tokenValid}
            onSubmit={page.saveMapCredentials}
          />
        </Grid>

        {/* Right: Backend Health & Payment Webhook Simulator */}
        <Grid size={{ xs: 12, md: 5 }}>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
            <ServiceHealthCard
              endpoint={page.apiEndpoint}
              online={page.online}
              pingMs={page.pingMs}
              checking={page.checking}
              onCheck={page.checkHealth}
            />
            <ManualPaymentCard form={page.paymentForm} onSubmit={page.reconcilePayment} pending={page.reconciling} />
          </Box>
        </Grid>
      </Grid>
    </Box>
  )
}

export default SystemSettingsPage
