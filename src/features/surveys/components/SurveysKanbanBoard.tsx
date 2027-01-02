'use client'

import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Chip from '@mui/material/Chip'
import Grid from '@mui/material/Grid'
import Typography from '@mui/material/Typography'

import type { SurveysKanbanBoardProps } from '../types'

const SurveysKanbanBoard = ({
  pending,
  revisions,
  approved,
  attentionTrees,
  eligibleTrees,
  incidents,
  onReview,
  onOpenTreeDetail
}: SurveysKanbanBoardProps) => {
  return (
    <Grid container spacing={3.5}>
      {/* Column 1: Antrean Review */}
      <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
        <Box
          sx={{
            bgcolor: 'action.hover',
            p: 2.5,
            borderRadius: '16px',
            border: '1px solid #DFE7E0',
            minHeight: 420
          }}
        >
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2.5 }}>
            <Typography variant='subtitle2' sx={{ fontWeight: 800, color: 'text.primary' }}>
              1. ANTREAN REVIEW
            </Typography>
            <Chip
              label={pending.length}
              size='small'
              sx={{ bgcolor: '#FEF6E6', color: '#D99A25', fontWeight: 700 }}
            />
          </Box>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            {pending.map(item => (
              <Card key={item.id} sx={{ borderRadius: '12px', border: '1px solid #DFE7E0' }}>
                <CardContent
                  sx={{ p: '16px !important', display: 'flex', flexDirection: 'column', gap: 1 }}
                >
                  <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                    <Typography variant='caption' sx={{ fontWeight: 700, color: '#176B4D' }}>
                      {item.batchId}
                    </Typography>
                    <Chip label={item.taskType} size='small' sx={{ height: 18, fontSize: '0.62rem' }} />
                  </Box>
                  <Typography variant='body2' sx={{ fontWeight: 700, color: 'text.primary' }}>
                    🌲 {item.treeCode} ({item.totalTreesSubmitted ?? '-'} Pohon)
                  </Typography>
                  <Typography variant='caption' sx={{ color: 'text.secondary' }}>
                    Petugas: {item.surveyor}
                  </Typography>
                  <Button
                    size='small'
                    variant='contained'
                    fullWidth
                    onClick={() => onReview(item)}
                    sx={{ mt: 1, bgcolor: '#176B4D', color: '#ffffff', fontWeight: 600 }}
                  >
                    Periksa & Setujui
                  </Button>
                </CardContent>
              </Card>
            ))}
            {pending.length === 0 && (
              <Typography variant='caption' sx={{ color: 'text.secondary' }}>
                Belum ada data.
              </Typography>
            )}
          </Box>
        </Box>
      </Grid>

      {/* Column 2: Butuh Verifikasi / Revisi */}
      <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
        <Box
          sx={{
            bgcolor: 'action.hover',
            p: 2.5,
            borderRadius: '16px',
            border: '1px solid #F3E3C3',
            minHeight: 420
          }}
        >
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2.5 }}>
            <Typography variant='subtitle2' sx={{ fontWeight: 800, color: 'text.primary' }}>
              2. BUTUH VERIFIKASI ULANG
            </Typography>
            <Chip
              label={revisions.length}
              size='small'
              sx={{ bgcolor: '#FEF6E6', color: '#D99A25', fontWeight: 700 }}
            />
          </Box>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            {revisions.map(item => (
              <Card key={item.id} sx={{ borderRadius: '12px', border: '1px solid #F3E3C3' }}>
                <CardContent
                  sx={{ p: '16px !important', display: 'flex', flexDirection: 'column', gap: 1 }}
                >
                  <Typography variant='caption' sx={{ fontWeight: 700, color: '#D99A25' }}>
                    {item.batchId}
                  </Typography>
                  <Typography variant='body2' sx={{ fontWeight: 700 }}>
                    {item.treeCode}
                  </Typography>
                  <Typography variant='caption' sx={{ color: 'text.secondary' }}>
                    {item.notes}
                  </Typography>
                  <Typography variant='caption' sx={{ color: 'text.secondary' }}>
                    {item.area} • {item.surveyor} • {item.date}
                  </Typography>
                  <Button
                    size='small'
                    variant='outlined'
                    fullWidth
                    onClick={() => onReview(item)}
                    sx={{ mt: 0.5, borderColor: '#D99A25', color: '#B7791F', fontWeight: 600 }}
                  >
                    Lihat Detail Hasil Survei
                  </Button>
                </CardContent>
              </Card>
            ))}
            {attentionTrees.map(tree => (
              <Card key={tree.id} sx={{ borderRadius: '12px', border: '1px solid #F3E3C3' }}>
                <CardContent
                  sx={{ p: '16px !important', display: 'flex', flexDirection: 'column', gap: 1 }}
                >
                  <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                    <Typography variant='caption' sx={{ fontWeight: 700, color: '#D99A25' }}>
                      {tree.treeCode}
                    </Typography>
                    <Chip
                      label='ATTENTION'
                      size='small'
                      sx={{
                        height: 18,
                        fontSize: '0.62rem',
                        bgcolor: '#FEF6E6',
                        color: '#D99A25',
                        fontWeight: 700
                      }}
                    />
                  </Box>
                  <Typography variant='body2' sx={{ fontWeight: 700 }}>
                    {tree.species?.localName}
                  </Typography>
                  <Typography variant='caption' sx={{ color: 'text.secondary' }}>
                    Kondisi tajuk perlu pemantauan ulang oleh surveyor.
                  </Typography>
                  <Button
                    size='small'
                    variant='outlined'
                    fullWidth
                    onClick={() => onOpenTreeDetail(tree)}
                    sx={{ mt: 0.5, borderColor: '#D99A25', color: '#B7791F', fontWeight: 600 }}
                  >
                    Lihat Hasil Survei Pohon
                  </Button>
                </CardContent>
              </Card>
            ))}
            {revisions.length === 0 && attentionTrees.length === 0 && (
              <Typography variant='caption' sx={{ color: 'text.secondary' }}>
                Belum ada data.
              </Typography>
            )}
          </Box>
        </Box>
      </Grid>

      {/* Column 3: Disetujui (Eligible Adopsi) */}
      <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
        <Box
          sx={{
            bgcolor: 'action.hover',
            p: 2.5,
            borderRadius: '16px',
            border: '1px solid #C6E3D2',
            minHeight: 420
          }}
        >
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2.5 }}>
            <Typography variant='subtitle2' sx={{ fontWeight: 800, color: 'text.primary' }}>
              3. DISETUJUI (ELIGIBLE)
            </Typography>
            <Chip
              label={approved.length + eligibleTrees.length}
              size='small'
              sx={{ bgcolor: '#E7F3EC', color: '#21865B', fontWeight: 700 }}
            />
          </Box>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            {approved.map(item => (
              <Card key={item.id} sx={{ borderRadius: '12px', border: '1px solid #C6E3D2' }}>
                <CardContent sx={{ p: '16px !important', display: 'flex', flexDirection: 'column', gap: 0.75 }}>
                  <Typography variant='caption' sx={{ fontWeight: 700, color: '#21865B' }}>
                    ✓ {item.batchId}
                  </Typography>
                  <Typography variant='body2' sx={{ fontWeight: 700 }}>
                    {item.treeCode}
                  </Typography>
                  <Typography variant='caption' sx={{ color: 'text.secondary' }}>
                    {item.area} • {item.surveyor} • {item.date}
                  </Typography>
                  <Button
                    size='small'
                    variant='outlined'
                    fullWidth
                    onClick={() => onReview(item)}
                    sx={{ mt: 0.5, borderColor: '#21865B', color: '#176B4D', fontWeight: 600 }}
                  >
                    Lihat Detail Hasil Survei
                  </Button>
                </CardContent>
              </Card>
            ))}
            {eligibleTrees.map(tree => (
              <Card key={tree.id} sx={{ borderRadius: '12px', border: '1px solid #C6E3D2' }}>
                <CardContent
                  sx={{ p: '16px !important', display: 'flex', flexDirection: 'column', gap: 0.75 }}
                >
                  <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                    <Typography variant='caption' sx={{ fontWeight: 700, color: '#176B4D' }}>
                      🌲 {tree.treeCode}
                    </Typography>
                    <Chip
                      label='ELIGIBLE'
                      size='small'
                      sx={{
                        height: 18,
                        fontSize: '0.62rem',
                        bgcolor: '#E7F3EC',
                        color: '#21865B',
                        fontWeight: 700
                      }}
                    />
                  </Box>
                  <Typography variant='body2' sx={{ fontWeight: 700, color: 'text.primary' }}>
                    {tree.species?.localName}
                  </Typography>
                  <Typography variant='caption' sx={{ fontStyle: 'italic', color: 'text.secondary' }}>
                    {tree.species?.scientificName}
                  </Typography>
                  {(tree.dbh_cm != null || tree.height_m != null) && (
                    <Typography variant='caption' sx={{ color: 'text.secondary' }}>
                      Diameter {tree.dbh_cm ?? '-'} cm • Tinggi {tree.height_m ?? '-'} m
                    </Typography>
                  )}
                  <Button
                    size='small'
                    variant='outlined'
                    fullWidth
                    onClick={() => onOpenTreeDetail(tree)}
                    sx={{ mt: 0.5, borderColor: '#21865B', color: '#176B4D', fontWeight: 600 }}
                  >
                    Lihat Hasil Survei Pohon
                  </Button>
                </CardContent>
              </Card>
            ))}
            {approved.length === 0 && eligibleTrees.length === 0 && (
              <Typography variant='caption' sx={{ color: 'text.secondary' }}>
                Belum ada data.
              </Typography>
            )}
          </Box>
        </Box>
      </Grid>

      {/* Column 4: Insiden Pohon Tumbang / Sakit */}
      <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
        <Box
          sx={{
            bgcolor: 'action.hover',
            p: 2.5,
            borderRadius: '16px',
            border: '1px solid #F5CECE',
            minHeight: 420
          }}
        >
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2.5 }}>
            <Typography variant='subtitle2' sx={{ fontWeight: 800, color: '#D94B4B' }}>
              4. INSIDEN POHON
            </Typography>
            <Chip
              label={incidents.length}
              size='small'
              sx={{ bgcolor: '#FDECEC', color: '#D94B4B', fontWeight: 700 }}
            />
          </Box>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            {incidents.map(incident => (
              <Card key={incident.id} sx={{ borderRadius: '12px', border: '1px solid #F5CECE' }}>
                <CardContent
                  sx={{ p: '16px !important', display: 'flex', flexDirection: 'column', gap: 1 }}
                >
                  <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                    <Typography variant='caption' sx={{ fontWeight: 700, color: '#D94B4B' }}>
                      {incident.ticketCode} • {incident.treeCode}
                    </Typography>
                    <Chip
                      label={incident.severityLabel}
                      size='small'
                      sx={{
                        height: 18,
                        fontSize: '0.62rem',
                        bgcolor: '#FDECEC',
                        color: '#D94B4B',
                        fontWeight: 700
                      }}
                    />
                  </Box>
                  <Typography variant='body2' sx={{ fontWeight: 600, color: 'text.primary' }}>
                    {incident.description}
                  </Typography>
                  <Button
                    size='small'
                    variant='outlined'
                    href='/dashboard/incidents'
                    sx={{ mt: 0.5, borderColor: '#D94B4B', color: '#D94B4B', fontWeight: 600 }}
                  >
                    Buka Triage Insiden
                  </Button>
                </CardContent>
              </Card>
            ))}
            {incidents.length === 0 && (
              <Typography variant='caption' sx={{ color: 'text.secondary' }}>
                Belum ada data.
              </Typography>
            )}
          </Box>
        </Box>
      </Grid>
    </Grid>
  )
}

export default SurveysKanbanBoard
