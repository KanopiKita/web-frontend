'use client'

// React & MUI Imports
import { useState, useEffect } from 'react'
import Alert from '@mui/material/Alert'
import Grid from '@mui/material/Grid'
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import CardHeader from '@mui/material/CardHeader'
import Typography from '@mui/material/Typography'
import Button from '@mui/material/Button'
import Chip from '@mui/material/Chip'
import Table from '@mui/material/Table'
import TableBody from '@mui/material/TableBody'
import TableCell from '@mui/material/TableCell'
import TableContainer from '@mui/material/TableContainer'
import TableHead from '@mui/material/TableHead'
import TableRow from '@mui/material/TableRow'
import Avatar from '@mui/material/Avatar'
import LinearProgress from '@mui/material/LinearProgress'
import Box from '@mui/material/Box'
import { KanopiApi } from '@/libs/apiClient'
import { useActiveRole } from '@/libs/rbacConfig'
import OnboardingBanner from '@/features/onboarding/components/OnboardingBanner'


export default function DashboardPage() {
  const { role, roleDef } = useActiveRole()
  const [realCounts, setRealCounts] = useState<{ totalAreas: number; totalTrees: number; adoptedTrees: number; pendingReviews: number; health: { status: string; count: number }[] } | null>(null)
  const [backendTrees, setBackendTrees] = useState<any[]>([])
  const [error, setError] = useState('')

  useEffect(() => {
    KanopiApi.getDashboardAggregates().then(setRealCounts).catch(err => setError(err.message));
    (role === 'SUPERADMIN' || role === 'AREA_OWNER' ? KanopiApi.getAdminTrees() : KanopiApi.getPublicTrees()).then(trees => setBackendTrees(trees.filter(t => t.verificationStatus === 'PENDING').slice(0, 5).map(t => ({
      id: t.treeCode || t.id, speciesLatin: t.species?.scientificName || '—', speciesLocal: t.species?.localName || '—',
      area: t.area?.name || '—', surveyor: '—', date: t.createdAt ? new Date(t.createdAt).toLocaleDateString('id-ID') : '—',
      status: 'PENDING_REVIEW', dbh: '—',
    })))).catch(err => setError(err.message))
  }, [role])

  const kpiData = [
    { title: 'Kawasan Konservasi', value: realCounts?.totalAreas ?? '—', subtitle: 'Sesuai cakupan akses akun', icon: 'ri-map-pin-2-fill', iconBg: '#E7F3EC', iconColor: '#176B4D' },
    { title: 'Pohon Terdaftar', value: realCounts?.totalTrees ?? '—', subtitle: 'Jumlah pohon tersimpan', icon: 'ri-plant-fill', iconBg: '#E7F3EC', iconColor: '#21865B' },
    { title: 'Pohon Teradopsi', value: realCounts?.adoptedTrees ?? '—', subtitle: 'Status adopsi aktual', icon: 'ri-hand-heart-fill', iconBg: '#FEF6E6', iconColor: '#D99A25' },
    { title: 'Menunggu Review Survei', value: realCounts?.pendingReviews ?? '—', subtitle: 'Submisi yang belum diputuskan', icon: 'ri-survey-line', iconBg: '#E8F2FA', iconColor: '#3478C0' },
  ]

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
                  label={roleDef.label}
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
        {kpiData.map((kpi, idx) => (
          <Grid key={idx} size={{ xs: 12, sm: 6, md: 3 }}>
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
        <Grid size={{ xs: 12, lg: 8 }}>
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
                  <Button variant='outlined' size='small' href='/trees' sx={{ borderColor: '#176B4D', color: '#176B4D', textTransform: 'none' }}>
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
                  {backendTrees.length === 0 && <TableRow><TableCell colSpan={5}>Tidak ada pohon menunggu verifikasi pada daftar ini.</TableCell></TableRow>}
                  {backendTrees.map(row => (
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
                        {row.status === 'PENDING_REVIEW' && (
                          <Chip label='Menunggu Review' size='small' sx={{ bgcolor: '#FEF6E6', color: '#D99A25', fontWeight: 600 }} />
                        )}
                        {row.status === 'NEEDS_INSPECTION' && (
                          <Chip label='Butuh Inspeksi' size='small' sx={{ bgcolor: '#FDECEC', color: '#D94B4B', fontWeight: 600 }} />
                        )}
                        {(row.status === 'ELIGIBLE_ADOPTION' || row.status === 'VERIFIED') && (
                          <Chip label='Siap Diadopsi' size='small' sx={{ bgcolor: '#E7F3EC', color: '#21865B', fontWeight: 600 }} />
                        )}
                        {row.status === 'ADOPTED' && (
                          <Chip label='Sudah Diadopsi' size='small' sx={{ bgcolor: '#E8F2FA', color: '#3478C0', fontWeight: 600 }} />
                        )}
                        {row.status === 'RESERVED' && (
                          <Chip label='Dipesan' size='small' sx={{ bgcolor: '#FEF6E6', color: '#D99A25', fontWeight: 600 }} />
                        )}
                      </TableCell>
                      <TableCell align='right'>
                        <Button
                          variant='contained'
                          size='small'
                          href='/trees'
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
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </Card>
        </Grid>

        {/* Side Panel: Quick Actions & Health Overview */}
        <Grid size={{ xs: 12, lg: 4 }}>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 5, maxWidth: '100%' }}>
            {/* Quick Actions Card (Role-Adaptive) */}
            <Card sx={{ borderRadius: '16px', border: '1px solid #DFE7E0', maxWidth: '100%' }}>
              <CardHeader title={<Typography variant='h6' sx={{ fontWeight: 700 }}>Aksi Cepat ({roleDef.shortLabel})</Typography>} />
              <CardContent sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                <Button
                  variant='outlined'
                  fullWidth
                  href='/areas'
                  startIcon={<i className='ri-map-2-line' />}
                  sx={{ justifyContent: 'flex-start', py: 1.5, borderColor: '#DFE7E0', color: 'text.primary', textTransform: 'none', fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}
                >
                  {role === 'ADOPTER' ? 'Eksplorasi Peta Kawasan Konservasi' : 'Peta Kawasan & Batas Polygon WebGIS'}
                </Button>
                <Button
                  variant='outlined'
                  fullWidth
                  href='/trees'
                  startIcon={<i className='ri-plant-line' />}
                  sx={{ justifyContent: 'flex-start', py: 1.5, borderColor: '#DFE7E0', color: 'text.primary', textTransform: 'none', fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}
                >
                  {role === 'SUPERADMIN' || role === 'AREA_OWNER' ? 'Review & Verifikasi Inventaris Pohon' : 'Lihat Daftar Pohon Terdaftar'}
                </Button>
                {(role === 'SUPERADMIN' || role === 'AREA_OWNER' || role === 'SURVEYOR') && (
                  <Button
                    variant='outlined'
                    fullWidth
                    href='/surveys'
                    startIcon={<i className='ri-kanban-view' />}
                    sx={{ justifyContent: 'flex-start', py: 1.5, borderColor: '#DFE7E0', color: 'text.primary', textTransform: 'none', fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}
                  >
                    {role === 'SURVEYOR' ? 'Pantau Status Submisi Survei' : 'Verifikasi Batch Survei (Kanban)'}
                  </Button>
                )}
                {(role === 'SUPERADMIN' || role === 'AREA_OWNER' || role === 'ADOPTER') && (
                  <Button
                    variant='outlined'
                    fullWidth
                    href='/adoptions'
                    startIcon={<i className='ri-hand-heart-line' />}
                    sx={{ justifyContent: 'flex-start', py: 1.5, borderColor: '#DFE7E0', color: '#176B4D', textTransform: 'none', fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}
                  >
                    {role === 'ADOPTER' ? 'Pilih Paket & Order Adopsi Pohon' : 'Kelola Paket & Rekonsiliasi Adopsi'}
                  </Button>
                )}
                <Button
                  variant='outlined'
                  fullWidth
                  href='/incidents'
                  startIcon={<i className='ri-alarm-warning-line' />}
                  sx={{ justifyContent: 'flex-start', py: 1.5, borderColor: '#DFE7E0', color: '#D94B4B', textTransform: 'none', fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}
                >
                  {role === 'SURVEYOR' ? 'Laporkan Insiden Pohon Baru' : 'Triage & Pantauan Insiden Pohon'}
                </Button>
                {role === 'SUPERADMIN' && (
                  <Button
                    variant='outlined'
                    fullWidth
                    href='/settings/system'
                    startIcon={<i className='ri-key-2-line' />}
                    sx={{ justifyContent: 'flex-start', py: 1.5, borderColor: '#DFE7E0', color: '#176B4D', textTransform: 'none', fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}
                  >
                    Kredensial Mapbox & Pengaturan Sistem
                  </Button>
                )}
              </CardContent>
            </Card>

            {/* Health Distribution Card */}
            <Card sx={{ borderRadius: '16px', border: '1px solid #DFE7E0', maxWidth: '100%' }}>
              <CardHeader title={<Typography variant='h6' sx={{ fontWeight: 700 }}>Distribusi Kondisi Pohon</Typography>} />
              <CardContent sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                {(realCounts?.health || []).map(item => {
                  const percent = realCounts?.totalTrees ? item.count / realCounts.totalTrees * 100 : 0
                  return <Box key={item.status}>
                    <Typography variant='body2'>{item.status}: {item.count} ({percent.toFixed(1)}%)</Typography>
                    <LinearProgress variant='determinate' value={percent} />
                  </Box>
                })}
                {realCounts?.totalTrees === 0 && <Typography variant='body2'>Belum ada pohon tersimpan.</Typography>}
              </CardContent>
            </Card>
          </Box>
        </Grid>
      </Grid>
    </Box>
  )
}
