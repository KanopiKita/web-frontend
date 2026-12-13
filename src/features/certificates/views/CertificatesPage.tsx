'use client'

import Box from '@mui/material/Box'
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import CardHeader from '@mui/material/CardHeader'
import Chip from '@mui/material/Chip'
import Grid from '@mui/material/Grid'
import Typography from '@mui/material/Typography'

import CertificatePreviewDialog from '../components/CertificatePreviewDialog'
import CertificateTable from '../components/CertificateTable'
import CertificateVerificationCard from '../components/CertificateVerificationCard'
import { useCertificatesPage } from '../hooks/useCertificatesPage'
import { CARBON_METHODOLOGY_CHIPS } from '../lib'

export default function CertificatesPage() {
  const page = useCertificatesPage()

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 6, maxWidth: '100%' }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 2 }}>
        <Box sx={{ flex: '1 1 300px', minWidth: 0 }}>
          <Typography variant='h5' sx={{ fontWeight: 700, color: 'text.primary' }}>
            Sertifikat Adopsi Digital & Metodologi Karbon
          </Typography>
          <Typography variant='body2' sx={{ color: 'text.secondary', mt: 0.5 }}>
            Verifikasi keaslian dan cetak sertifikat adopsi pohon yang tersimpan.
          </Typography>
        </Box>
      </Box>

      {/* Carbon methodology and live verification cards */}
      <Grid container spacing={5} sx={{ width: '100%', m: 0 }}>
        <Grid size={{ xs: 12, md: 6 }}>
          <Card sx={{ borderRadius: '16px', border: '1px solid #DFE7E0', height: '100%' }}>
            <CardHeader
              title={<Typography variant='h6' sx={{ fontWeight: 700 }}>Ketersediaan Estimasi Karbon</Typography>}
            />
            <CardContent>
              <Typography variant='body2' sx={{ color: 'text.secondary', mb: 2 }}>
                Estimasi karbon belum tersedia karena data pengukuran DBH, tinggi, dan berat jenis kayu belum tersimpan.
                Sertifikat ini mengonfirmasi adopsi pohon; belum menyatakan kredit atau serapan karbon terverifikasi.
              </Typography>
              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1.5 }}>
                {CARBON_METHODOLOGY_CHIPS.map(chip => (
                  <Chip
                    key={chip.label}
                    label={chip.label}
                    sx={{ bgcolor: chip.bg, color: chip.color, fontWeight: 600 }}
                  />
                ))}
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid size={{ xs: 12, md: 6 }}>
          <CertificateVerificationCard
            input={page.verifyInput}
            verifying={page.verifying}
            result={page.verifyResult}
            error={page.verifyError}
            onInputChange={page.setVerifyInput}
            onSubmit={page.submitVerification}
          />
        </Grid>
      </Grid>

      {/* Issued certificates table */}
      <Card sx={{ borderRadius: '16px', border: '1px solid #DFE7E0' }}>
        <CardHeader
          title={
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
              <Typography variant='h6' sx={{ fontWeight: 700 }}>Daftar Sertifikat Diterbitkan</Typography>
              <Chip label={`${page.rows.length} Sertifikat Terbit`} size='small' color='success' sx={{ fontWeight: 600 }} />
            </Box>
          }
        />
        <CertificateTable
          rows={page.rows}
          loading={page.loading}
          onValidate={page.validateRow}
          onPreview={page.openPreview}
        />
      </Card>

      <CertificatePreviewDialog
        certificate={page.previewCert}
        onClose={page.closePreview}
        onPrint={() => window.print()}
      />
    </Box>
  )
}
