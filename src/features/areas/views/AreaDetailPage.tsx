'use client'

import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Chip from '@mui/material/Chip'
import CircularProgress from '@mui/material/CircularProgress'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'

import { useRouter } from 'next/navigation'

import AreaDetailDashboard from '../components/AreaDetailDashboard'
import { areaError } from '../errors'
import { useAreaDetailPage } from '../hooks/useAreaDetailPage'
import { formatHectares } from '../lib'

type Props = {
  areaId: string
}

export default function AreaDetailPage({ areaId }: Props) {
  const router = useRouter()
  const detail = useAreaDetailPage(areaId)

  if (detail.loading) {
    return (
      <Stack alignItems='center' sx={{ py: 10 }}>
        <CircularProgress />
        <Typography sx={{ mt: 2 }} color='text.secondary'>
          Memuat detail kawasan…
        </Typography>
      </Stack>
    )
  }

  if (detail.error) {
    return (
      <Stack spacing={2}>
        <Button
          variant='text'
          startIcon={<i className='ri-arrow-left-line' />}
          onClick={() => router.push('/dashboard/areas')}
          sx={{ alignSelf: 'flex-start' }}
        >
          Kembali ke daftar kawasan
        </Button>
        <Alert
          severity='error'
          action={<Button onClick={() => void detail.refetch()}>Coba Lagi</Button>}
        >
          {areaError(detail.error)}
        </Alert>
      </Stack>
    )
  }

  if (!detail.area) {
    return (
      <Stack spacing={2}>
        <Button
          variant='text'
          startIcon={<i className='ri-arrow-left-line' />}
          onClick={() => router.push('/dashboard/areas')}
          sx={{ alignSelf: 'flex-start' }}
        >
          Kembali ke daftar kawasan
        </Button>
        <Alert severity='warning'>Kawasan tidak ditemukan atau tidak dapat Anda akses.</Alert>
      </Stack>
    )
  }

  const area = detail.area

  return (
    <Stack spacing={3}>
      <Box>
        <Button
          variant='text'
          startIcon={<i className='ri-arrow-left-line' />}
          onClick={() => router.push('/dashboard/areas')}
          sx={{ alignSelf: 'flex-start', mb: 1 }}
        >
          Kembali ke daftar kawasan
        </Button>

        <Typography variant='h5' sx={{ fontWeight: 700 }}>
          {area.name}
        </Typography>
        {area.description && (
          <Typography variant='body2' color='text.secondary' sx={{ maxWidth: 900 }}>
            {area.description}
          </Typography>
        )}
        <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', alignItems: 'center', mt: 1.5 }}>
          {area.organization && <Chip size='small' label={`Pengelola: ${area.organization.name}`} />}
          <Chip size='small' label={`Legalitas: ${area.legalStatus}`} />
          <Chip
            size='small'
            color={area.publicationStatus === 'PUBLISHED' ? 'success' : 'default'}
            label={area.publicationStatus === 'PUBLISHED' ? 'Dipublikasikan' : 'Draft'}
          />
          <Chip size='small' variant='outlined' label={formatHectares(area.hectares)} />
          <Chip size='small' variant='outlined' label={`${area._count?.trees ?? 0} pohon`} />
        </Box>
      </Box>

      <AreaDetailDashboard
        area={area}
        trees={detail.trees}
        onOpenDocument={documentId => void detail.openDocument(documentId)}
        canReview={detail.canReview}
        canPublish={detail.canPublish}
        pending={detail.pending}
        onReviewLegal={status => void detail.reviewLegal(status)}
        onPublish={() => void detail.publish()}
      />
    </Stack>
  )
}
