'use client'

import Alert from '@mui/material/Alert'
import Avatar from '@mui/material/Avatar'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import CardHeader from '@mui/material/CardHeader'
import Chip from '@mui/material/Chip'
import Grid from '@mui/material/Grid'
import LinearProgress from '@mui/material/LinearProgress'
import Table from '@mui/material/Table'
import TableBody from '@mui/material/TableBody'
import TableCell from '@mui/material/TableCell'
import TableContainer from '@mui/material/TableContainer'
import TableHead from '@mui/material/TableHead'
import TableRow from '@mui/material/TableRow'
import Typography from '@mui/material/Typography'

import OnboardingBanner from '@/features/onboarding/components/OnboardingBanner'

import { DASHBOARD_REVIEW_STATUS_META } from '../lib'
import { useDashboardPage } from '../hooks/useDashboardPage'

export default function DashboardPage() {
  const {
    roleLabel,
    canReview,
    kpis,
    pendingReviews,
    health,
    quickActions,
    totalTrees,
    isPendingReviewsLoading,
    error
  } = useDashboardPage()

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 6, maxWidth: '100%' }}>
      {error && <Alert severity='error'>{error}</Alert>}
      <OnboardingBanner />
      {/* Top Banner / Welcome Section */}
      <Card
        sx={{
          background: 'linear-gradient(135deg, #176B4D 0%, #104D39 100%)',
          color: '#ffffff',
          borderRadius: '16px',
          overflow: 'hidden',
          boxShadow: '0 8px 24px rgba(23, 107, 77, 0.18)'
        }}
      >
        <CardContent sx={{ p: { xs: 4, md: 6 } }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 3 }}>
            <Box sx={{ flex: '1 1 300px', minWidth: 0 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 2, mb: 1 }}>
                <Typography variant='h4' sx={{ color: '#ffffff', fontWeight: 700, fontSize: { xs: '1.25rem', sm: '1.5rem', md: '1.85rem' } }}>
                  Selamat Datang di Kanopi Kita Backoffice
                </Typography>
                <Chip
                  label={roleLabel}
                  size='small'
                  sx={{
                    bgcolor: '#C8E66A',
                    color: '#17251E',
                    fontWeight: 700,
                    fontSize: '0.75rem'
                  }}
                />
              </Box>
              <Typography variant='body1' sx={{ color: 'rgba(255, 255, 255, 0.85)', maxWidth: 680 }}>
                Pusat kendali komprehensif untuk pengawasan seluruh kawasan konservasi, penugasan surveyor, review submisi pohon, pengelolaan adopsi, dan validasi data serapan karbon.
              </Typography>
            </Box>
          </Box>
        </CardContent>
      </Card>

      {/* KPI Cards Grid */}
      <Grid container spacing={5} sx={{ width: '100%', m: 0 }}>
        {kpis.map(kpi => (
          <Grid key={kpi.key} size={{ xs: 12, sm: 6, md: 3 }}>
            <Card
              sx={{
                borderRadius: '16px',
                border: '1px solid #DFE7E0',
                overflow: 'hidden',
                transition: 'transform 0.2s, box-shadow 0.2s',
                '&:hover': {
                  transform: 'translateY(-3px)',
                  boxShadow: '0 6px 18px rgba(0,0,0,0.06)'
                }
              }}
            >
              <CardContent sx={{ p: 4 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 3 }}>
                  <Avatar
                    sx={{
                      bgcolor: kpi.iconBg,
                      color: kpi.iconColor,
                      width: 48,
                      height: 48,
                      borderRadius: '12px'
                    }}
                  >
                    <i className={kpi.icon} style={{ fontSize: '1.5rem' }} />
                  </Avatar>
                  <Typography variant='caption' sx={{ color: '#21865B', fontWeight: 600, bgcolor: '#E7F3EC', px: 1.5, py: 0.5, borderRadius: '8px' }}>
                    Aktif
                  </Typography>
                </Box>
                <Typography variant='h5' sx={{ fontWeight: 700, color: 'text.primary', mb: 0.5 }}>
                  {kpi.value}
                </Typography>
                <Typography variant='body2' sx={{ color: 'text.secondary', fontWeight: 500, mb: 1.5 }}>
                  {kpi.title}
                </Typography>
                <Typography variant='caption' sx={{ color: '#889890', display: 'block' }}>
                  {kpi.subtitle}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      {/* Main Grid: Priority Survey Submissions & Health Stats */}
      <Grid container spacing={5} sx={{ width: '100%', m: 0 }}>
        {/* Table: Antrean Review Survei Lapangan */}
        {canReview && <Grid size={{ xs: 12, lg: 8 }}>
          <Card sx={{ borderRadius: '16px', border: '1px solid #DFE7E0', maxWidth: '100%' }}>
            <CardHeader
              title={
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 2 }}>
                  <Box sx={{ minWidth: 0, flex: '1 1 240px' }}>
                    <Typography variant='h6' sx={{ fontWeight: 700, color: 'text.primary' }}>
                      Antrean Verifikasi Lapangan (Survei Pohon)
                    </Typography>
                    <Typography variant='body2' sx={{ color: 'text.secondary' }}>
                      Input terbaru dari surveyor mobile yang memerlukan persetujuan sebelum dipublikasikan ke katalog adopsi.
                    </Typography>
                  </Box>
                  <Button variant='outlined' size='small' href='/dashboard/trees' sx={{ borderColor: '#176B4D', color: '#176B4D', textTransform: 'none' }}>
                    Lihat Semua
                  </Button>
                </Box>
              }
              sx={{ pb: 1 }}
            />
            <TableContainer sx={{ maxWidth: '100%', overflowX: 'auto' }}>
              <Table sx={{ minWidth: 650 }}>
                <TableHead sx={{ bgcolor: 'action.hover' }}>
                  <TableRow>
                    <TableCell sx={{ fontWeight: 600, color: 'text.primary' }}>ID & Pohon</TableCell>
                    <TableCell sx={{ fontWeight: 600, color: 'text.primary' }}>Kawasan</TableCell>
                    <TableCell sx={{ fontWeight: 600, color: 'text.primary' }}>Surveyor & Waktu</TableCell>
                    <TableCell sx={{ fontWeight: 600, color: 'text.primary' }}>Status</TableCell>
                    <TableCell align='right' sx={{ fontWeight: 600, color: 'text.primary' }}>Aksi</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {isPendingReviewsLoading && (
                    <TableRow>
                      <TableCell colSpan={5}>Memuat antrean verifikasi...</TableCell>
                    </TableRow>
                  )}
                  {!isPendingReviewsLoading && pendingReviews.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={5}>Tidak ada pohon menunggu verifikasi pada daftar ini.</TableCell>
                    </TableRow>
                  )}
                  {!isPendingReviewsLoading &&
                    pendingReviews.map(row => {
                      const status = DASHBOARD_REVIEW_STATUS_META[row.status]

                      return (
                        <TableRow key={row.id} hover sx={{ '&:last-child td, &:last-child th': { border: 0 } }}>
                          <TableCell>
                            <Box sx={{ display: 'flex', flexDirection: 'column' }}>
                              <Typography variant='body2' sx={{ fontWeight: 700, color: 'text.primary' }}>
                                {row.speciesLocal}
                              </Typography>
                              <Typography variant='caption' sx={{ fontStyle: 'italic', color: 'text.secondary' }}>
                                {row.speciesLatin}
                              </Typography>
                              <Typography variant='caption' sx={{ color: '#176B4D', fontWeight: 600, mt: 0.5 }}>
                                {row.id} • DBH {row.dbh}
                              </Typography>
                            </Box>
                          </TableCell>
                          <TableCell>
                            <Typography variant='body2' sx={{ color: 'text.primary' }}>
                              {row.area}
                            </Typography>
                          </TableCell>
                          <TableCell>
                            <Typography variant='body2' sx={{ color: 'text.primary' }}>
                              {row.surveyor}
                            </Typography>
                            <Typography variant='caption' sx={{ color: 'text.secondary' }}>
                              {row.date}
                            </Typography>
                          </TableCell>
                          <TableCell>
                            <Chip
                              label={status.label}
                              size='small'
                              sx={{ bgcolor: status.bgcolor, color: status.color, fontWeight: 600 }}
                            />
                          </TableCell>
                          <TableCell align='right'>
                            <Button
                              variant='contained'
                              size='small'
                              href='/dashboard/trees'
                              sx={{
                                bgcolor: '#176B4D',
                                color: '#ffffff',
                                textTransform: 'none',
                                borderRadius: '8px',
                                fontWeight: 600,
                                '&:hover': { bgcolor: '#104D39' }
                              }}
                            >
                              Review
                            </Button>
                          </TableCell>
                        </TableRow>
                      )
                    })}
                </TableBody>
              </Table>
            </TableContainer>
          </Card>
        </Grid>}

        {/* Side Panel: Quick Actions & Health Overview */}
        <Grid size={{ xs: 12, lg: canReview ? 4 : 12 }}>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 5, maxWidth: '100%' }}>
            {/* Quick Actions Card (Role-Adaptive) */}
            <Card sx={{ borderRadius: '16px', border: '1px solid #DFE7E0', maxWidth: '100%' }}>
              <CardHeader title={<Typography variant='h6' sx={{ fontWeight: 700 }}>Aksi Cepat ({roleLabel})</Typography>} />
              <CardContent sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                {quickActions.map(action => (
                  <Button
                    key={action.key}
                    variant='outlined'
                    fullWidth
                    href={action.href}
                    startIcon={<i className={action.icon} />}
                    sx={{ justifyContent: 'flex-start', py: 1.5, borderColor: '#DFE7E0', color: action.color, textTransform: 'none', fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}
                  >
                    {action.label}
                  </Button>
                ))}
              </CardContent>
            </Card>

            {/* Health Distribution Card */}
            <Card sx={{ borderRadius: '16px', border: '1px solid #DFE7E0', maxWidth: '100%' }}>
              <CardHeader title={<Typography variant='h6' sx={{ fontWeight: 700 }}>Distribusi Kondisi Pohon</Typography>} />
              <CardContent sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                {health.map(item => (
                  <Box key={item.status}>
                    <Typography variant='body2'>{item.status}: {item.count} ({item.percentLabel}%)</Typography>
                    <LinearProgress variant='determinate' value={item.percent} />
                  </Box>
                ))}
                {totalTrees === 0 && <Typography variant='body2'>Belum ada pohon tersimpan.</Typography>}
              </CardContent>
            </Card>
          </Box>
        </Grid>
      </Grid>
    </Box>
  )
}
