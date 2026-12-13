'use client'

import Alert from '@mui/material/Alert'
import Button from '@mui/material/Button'
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import CardHeader from '@mui/material/CardHeader'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'

import type { CertificateVerificationCardProps } from '../types'

export default function CertificateVerificationCard({
  input,
  verifying,
  result,
  error,
  onInputChange,
  onSubmit
}: CertificateVerificationCardProps) {
  return (
    <Card sx={{ borderRadius: '16px', border: '1px solid #DFE7E0', height: '100%' }}>
      <CardHeader
        title={<Typography variant='h6' sx={{ fontWeight: 700 }}>Verifikasi Keaslian Nomor Sertifikat</Typography>}
      />
      <CardContent>
        <form onSubmit={onSubmit} style={{ display: 'flex', gap: '12px', marginBottom: '12px' }}>
          <TextField
            size='small'
            fullWidth
            label='Nomor Sertifikat / Token QR'
            value={input}
            onChange={event => onInputChange(event.target.value)}
            placeholder='Contoh: CERT-KNP-2026-0001'
          />
          <Button
            type='submit'
            variant='contained'
            disabled={verifying}
            sx={{ bgcolor: '#176B4D', color: '#ffffff', fontWeight: 600, whiteSpace: 'nowrap' }}
          >
            {verifying ? 'Mengecek...' : 'Verifikasi'}
          </Button>
        </form>

        {result && (
          <Alert severity='success' sx={{ borderRadius: '10px' }}>
            <strong>Sertifikat Valid!</strong> Milik <strong>{result.adopter_name}</strong> untuk pohon{' '}
            <strong>{result.tree_code} ({result.species})</strong> di {result.area}.
          </Alert>
        )}
        {error && (
          <Alert severity='error' sx={{ borderRadius: '10px' }}>
            {error}
          </Alert>
        )}
      </CardContent>
    </Card>
  )
}
