'use client'

import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Chip from '@mui/material/Chip'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import Divider from '@mui/material/Divider'
import Grid from '@mui/material/Grid'
import Typography from '@mui/material/Typography'

import CertificateQr from '@/components/CertificateQr'

import type { CertificatePreviewDialogProps } from '../types'

export default function CertificatePreviewDialog({
  certificate,
  onClose,
  onPrint
}: CertificatePreviewDialogProps) {
  return (
    <Dialog open={Boolean(certificate)} onClose={onClose} maxWidth='md' fullWidth>
      <DialogContent id='certificate-print' sx={{ p: 4 }}>
        <style>{`@media print { body * { visibility: hidden; } #certificate-print, #certificate-print * { visibility: visible; } #certificate-print { position: fixed; inset: 0; overflow: visible; background: white; } }`}</style>
        {certificate && (
          <Box
            sx={{
              border: '6px double #176B4D',
              borderRadius: '16px',
              p: { xs: 3, md: 5 },
              bgcolor: '#FAFDFB',
              position: 'relative',
              textAlign: 'center'
            }}
          >
            <Chip
              label='SERTIFIKAT ADOPSI POHON'
              sx={{ bgcolor: '#E7F3EC', color: '#176B4D', fontWeight: 800, mb: 2, letterSpacing: '0.06em' }}
            />
            <Typography variant='h4' sx={{ fontWeight: 800, color: 'text.primary', mb: 0.5 }}>
              KANOPI KITA INDONESIA
            </Typography>
            <Typography variant='caption' sx={{ color: 'text.secondary', display: 'block', mb: 3 }}>
              Nomor Sertifikat: <strong>{certificate.id}</strong> • Tanggal Terbit: {certificate.issuedDate}
            </Typography>

            <Typography variant='body2' sx={{ color: 'text.secondary' }}>Diberikan dengan hormat kepada:</Typography>
            <Typography variant='h4' sx={{ fontWeight: 800, color: '#176B4D', my: 1.5 }}>
              {certificate.recipient}
            </Typography>
            <Typography variant='body2' sx={{ color: 'text.secondary', maxWidth: 580, mx: 'auto', mb: 3 }}>
              Atas kontribusi nyata dalam pemeliharaan ekosistem hutan dan adopsi pohon terdaftar yang dipantau secara
              berkala melalui sistem pemantauan geospasial Kanopi Kita.
            </Typography>

            <Divider sx={{ my: 3 }} />

            <Grid container spacing={2} sx={{ textAlign: 'left', maxWidth: 620, mx: 'auto', mb: 3 }}>
              <Grid size={{ xs: 6 }}>
                <Typography variant='caption' sx={{ color: 'text.secondary' }}>Kode Tag & Spesies Pohon:</Typography>
                <Typography variant='body2' sx={{ fontWeight: 700, color: 'text.primary' }}>
                  {certificate.treeCode} — {certificate.species}
                </Typography>
              </Grid>
              <Grid size={{ xs: 6 }}>
                <Typography variant='caption' sx={{ color: 'text.secondary' }}>Estimasi Serapan Biomassa:</Typography>
                <Typography variant='body2' sx={{ fontWeight: 700, color: '#21865B' }}>
                  {certificate.carbonOffset}
                </Typography>
              </Grid>
              <Grid size={{ xs: 12 }}>
                <Typography variant='caption' sx={{ color: 'text.secondary' }}>Lokasi Kawasan Konservasi:</Typography>
                <Typography variant='body2' sx={{ fontWeight: 700, color: 'text.primary' }}>
                  {certificate.area}
                </Typography>
              </Grid>
            </Grid>

            <Box
              sx={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                mt: 4,
                px: 2,
                flexWrap: 'wrap',
                gap: 2
              }}
            >
              <Box sx={{ textAlign: 'left' }}>
                <Typography variant='caption' sx={{ color: 'text.secondary', display: 'block' }}>
                  Pengelola Kawasan Resmi:
                </Typography>
                <Typography variant='body2' sx={{ fontWeight: 700, color: 'text.primary', mt: 1 }}>
                  Kanopi Kita
                </Typography>
                <Typography variant='caption' sx={{ color: '#176B4D', fontWeight: 600 }}>
                  Verifikasi keaslian menggunakan nomor sertifikat
                </Typography>
              </Box>

              {/* QR encodes the actual certificate number accepted by the verifier. */}
              <Box
                sx={{
                  p: 1.5,
                  border: '2px solid #176B4D',
                  borderRadius: '10px',
                  bgcolor: '#ffffff',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 1.5
                }}
              >
                <CertificateQr value={certificate.id} />
                <Box sx={{ textAlign: 'left' }}>
                  <Typography variant='caption' sx={{ fontWeight: 800, color: 'text.primary', display: 'block' }}>
                    SCAN VERIFIKASI RESMI
                  </Typography>
                  <Typography variant='caption' sx={{ color: '#176B4D', fontFamily: 'monospace', fontSize: '0.68rem' }}>
                    ID: {certificate.id}
                  </Typography>
                </Box>
              </Box>
            </Box>
          </Box>
        )}
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} sx={{ color: 'text.secondary' }}>
          Tutup
        </Button>
        <Button
          variant='contained'
          startIcon={<i className='ri-printer-line' />}
          onClick={onPrint}
          sx={{ bgcolor: '#176B4D', color: '#ffffff', fontWeight: 600 }}
        >
          Cetak / Simpan sebagai PDF
        </Button>
      </DialogActions>
    </Dialog>
  )
}
