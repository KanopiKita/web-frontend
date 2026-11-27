'use client'

import { useState, useEffect } from 'react'
import Card from '@mui/material/Card'
import Typography from '@mui/material/Typography'
import Button from '@mui/material/Button'
import Chip from '@mui/material/Chip'
import Table from '@mui/material/Table'
import TableBody from '@mui/material/TableBody'
import TableCell from '@mui/material/TableCell'
import TableContainer from '@mui/material/TableContainer'
import TableHead from '@mui/material/TableHead'
import TableRow from '@mui/material/TableRow'
import Box from '@mui/material/Box'
import TextField from '@mui/material/TextField'
import MenuItem from '@mui/material/MenuItem'
import Dialog from '@mui/material/Dialog'
import DialogTitle from '@mui/material/DialogTitle'
import DialogContent from '@mui/material/DialogContent'
import DialogActions from '@mui/material/DialogActions'
import Alert from '@mui/material/Alert'
import CircularProgress from '@mui/material/CircularProgress'
import ToastAlert from '@/components/shared/ToastAlert'
import { useActiveRole } from '@/libs/rbacConfig'
import { KanopiApi } from '@/libs/apiClient'

export default function TreesPage() {
  const { role } = useActiveRole()
  const canReview = role === 'SUPERADMIN' || role === 'AREA_OWNER'
  const [filterStatus, setFilterStatus] = useState('ALL')
  const [selectedTree, setSelectedTree] = useState<any>(null)
  const [openModal, setOpenModal] = useState(false)
  const [openRegisterModal, setOpenRegisterModal] = useState(false)
  const [trees, setTrees] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  const [availableAreas, setAvailableAreas] = useState<any[]>([])
  const [availableSpecies, setAvailableSpecies] = useState<any[]>([])

  // Register Tree Form State
  const [regAreaId, setRegAreaId] = useState('')
  const [regSpeciesId, setRegSpeciesId] = useState('')
  const [regTreeCode, setRegTreeCode] = useState('')
  const [regBarcode, setRegBarcode] = useState('')
  const [regLat, setRegLat] = useState('-5.9712')
  const [regLng, setRegLng] = useState('107.0234')
  const [regDbh, setRegDbh] = useState('25.0')
  const [regHeight, setRegHeight] = useState('6.0')
  const [regHealth, setRegHealth] = useState('HEALTHY')

  const [error, setError] = useState<string | null>(null)
  const [successMsg, setSuccessMsg] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const [notes, setNotes] = useState('')

  const handleOpenRegisterModal = async () => {
    setError(null)
    setOpenRegisterModal(true)
    try {
      const [areasRes, speciesRes] = await Promise.all([
        KanopiApi.getPublicAreas().catch(() => []),
        KanopiApi.getMasterSpecies().catch(() => [])
      ])
      if (Array.isArray(areasRes)) {
        setAvailableAreas(areasRes)
        if (areasRes.length > 0 && !regAreaId) setRegAreaId(areasRes[0].id)
      }
      if (Array.isArray(speciesRes)) {
        setAvailableSpecies(speciesRes)
        if (speciesRes.length > 0 && !regSpeciesId) setRegSpeciesId(speciesRes[0].id)
      }
    } catch {}
  }

  const handleRegisterTreeSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!regAreaId || !regSpeciesId) {
      setError('Kawasan dan spesies wajib dipilih.')
      return
    }
    setSaving(true)
    setError(null)
    try {
      await KanopiApi.registerTree({
        area_id: regAreaId,
        species_id: regSpeciesId,
        tree_code: regTreeCode.trim() || undefined,
        barcode_uid: regBarcode.trim() || undefined,
        latitude: parseFloat(regLat) || -5.9712,
        longitude: parseFloat(regLng) || 107.0234,
        dbh_cm: parseFloat(regDbh) || undefined,
        height_m: parseFloat(regHeight) || undefined,
        health_status: regHealth
      })
      setSuccessMsg(`Pohon baru (${regTreeCode || 'Tersimpan'}) berhasil didaftarkan ke inventaris!`)
      setOpenRegisterModal(false)
      setRegTreeCode('')
      setRegBarcode('')
      await fetchTrees()
    } catch (err: any) {
      setError(err?.message || 'Gagal mendaftarkan pohon.')
    } finally {
      setSaving(false)
    }
  }

  const handleUpdateAvailability = async (treeId: string, status: 'ELIGIBLE' | 'RESERVED' | 'ADOPTED' | 'UNAVAILABLE') => {
    setSaving(true)
    setError(null)
    try {
      await KanopiApi.updateTreeAvailability(treeId, status)
      setSuccessMsg(`Status ketersediaan adopsi berhasil diubah menjadi: ${status}`)
      await fetchTrees()
      if (selectedTree && selectedTree.rawId === treeId) {
        setSelectedTree({ ...selectedTree, adoptionStatus: status })
      }
    } catch (err: any) {
      setError(err?.message || 'Gagal mengubah status ketersediaan.')
    } finally {
      setSaving(false)
    }
  }

  const handlePublishTree = async (treeId: string) => {
    setSaving(true)
    setError(null)
    try {
      await KanopiApi.publishTree(treeId)
      setSuccessMsg('Pohon berhasil dipublikasikan ke katalog adopter publik!')
      await fetchTrees()
    } catch (err: any) {
      setError(err?.message || 'Gagal mempublikasikan pohon.')
    } finally {
      setSaving(false)
    }
  }

    const fetchTrees = async () => {
      setLoading(true)
      try {
        const res = canReview ? await KanopiApi.getAdminTrees() : await KanopiApi.getPublicTrees()

        if (res && Array.isArray(res) && res.length > 0) {
          const mapped = res.map((t: any) => ({
            id: t.treeCode || t.id,
            rawId: t.id,
            speciesLatin: t.species?.scientificName || '—',
            speciesLocal: t.species?.localName || '—',
            area: t.area?.name || '—',
            surveyor: t.surveyor?.name || '—',
            date: t.createdAt ? new Date(t.createdAt).toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' }) : '—',
            status: t.verificationStatus || t.verification_status || 'PENDING',
            adoptionStatus: t.adoptionStatus || t.adoption_status || 'UNAVAILABLE',
            health: t.healthStatus === 'HEALTHY' ? 'Sehat (Daun Rimbun)' : t.healthStatus === 'ATTENTION' ? 'Butuh Pemantauan' : t.healthStatus || 'UNASSESSED',
            dbh: t.dbhCm == null ? '—' : `${t.dbhCm} cm`,
            height: t.heightM == null ? '—' : `${t.heightM} m`,
            lat: t.latitude ?? '—',
            lng: t.longitude ?? '—',
            notes: `Tag QR: ${t.barcodeUid || 'Belum tersedia'}`
          }))
          setTrees(mapped)
        } else {
          setTrees([])
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Gagal memuat pohon.')
      } finally {
        setLoading(false)
      }
    }

  useEffect(() => { fetchTrees() }, [role])

  const handleReviewClick = (tree: any) => {
    setSelectedTree(tree)
    setNotes('')
    setError(null)
    setOpenModal(true)
  }

  const submitReview = async (decision: 'APPROVED' | 'REVISION_REQUIRED') => {
    if (!selectedTree || notes.trim().length < 5) return
    setSaving(true)
    setError(null)
    try {
      await KanopiApi.reviewTree(selectedTree.rawId, decision, notes.trim())
      setOpenModal(false)
      await fetchTrees()
    } catch (err: any) {
      setError(err.message || 'Keputusan gagal disimpan.')
    } finally { setSaving(false) }
  }

  const handleExportCsv = () => {
    const headers = ['Kode Pohon,Spesies Lokal,Spesies Ilmiah,Kawasan,DBH,Tinggi,Kesehatan,Status Adopsi,Tanggal']
    const rows = filteredTrees.map(t =>
      `"${t.id}","${t.speciesLocal}","${t.speciesLatin}","${t.area}","${t.dbh}","${t.height}","${t.health}","${t.adoptionStatus}","${t.date}"`
    )
    const csvContent = 'data:text/csv;charset=utf-8,' + [headers, ...rows].join('\n')
    const encodedUri = encodeURI(csvContent)
    const link = document.createElement('a')
    link.setAttribute('href', encodedUri)
    link.setAttribute('download', 'inventaris-pohon-kanopi-kita.csv')
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  const filteredTrees = trees.filter(t => {
    if (filterStatus === 'ALL') return true
    if (filterStatus === 'ELIGIBLE') return t.adoptionStatus === 'ELIGIBLE'
    if (filterStatus === 'ADOPTED') return t.adoptionStatus === 'ADOPTED'
    if (filterStatus === 'RESERVED') return t.adoptionStatus === 'RESERVED'
    return filterStatus === 'PENDING_REVIEW' ? t.status === 'PENDING' : t.status === filterStatus
  })

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 6, maxWidth: '100%' }}>
      {/* Header */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 2 }}>
        <Box sx={{ flex: '1 1 300px', minWidth: 0 }}>
          <Typography variant='h5' sx={{ fontWeight: 700, color: 'text.primary' }}>
            Inventaris & Review Pohon Survei
          </Typography>
          <Typography variant='body2' sx={{ color: 'text.secondary' }}>
            Validasi data hasil survei lapangan, evaluasi metrik DBH/kesehatan, dan penetapan kelayakan adopsi pohon.
          </Typography>
        </Box>
        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2 }}>
          <TextField
            select
            size='small'
            value={filterStatus}
            onChange={e => setFilterStatus(e.target.value)}
            sx={{ minWidth: 180 }}
          >
            <MenuItem value='ALL'>Semua Status</MenuItem>
            <MenuItem value='ELIGIBLE'>Tersedia / Siap Adopsi</MenuItem>
            <MenuItem value='ADOPTED'>Sudah Diadopsi</MenuItem>
            <MenuItem value='RESERVED'>Dipesan (Reserved)</MenuItem>
            <MenuItem value='PENDING_REVIEW'>Menunggu Review</MenuItem>
          </TextField>
          <Button
            variant='contained'
            startIcon={<i className='ri-download-2-line' />}
            onClick={handleExportCsv}
            sx={{ bgcolor: '#176B4D', textTransform: 'none', fontWeight: 600, '&:hover': { bgcolor: '#104D39' } }}
          >
            Ekspor Data (CSV)
          </Button>
          {canReview && (
            <Button
              variant='contained'
              startIcon={<i className='ri-add-circle-line' />}
              onClick={handleOpenRegisterModal}
              sx={{ bgcolor: '#21865B', textTransform: 'none', fontWeight: 600, '&:hover': { bgcolor: '#176B4D' } }}
            >
              + Daftarkan Pohon Manual
            </Button>
          )}
        </Box>
      </Box>

      {/* Floating Materialize Toast Notifications */}
      <ToastAlert
        open={Boolean(successMsg)}
        message={successMsg || ''}
        severity='success'
        onClose={() => setSuccessMsg(null)}
      />
      <ToastAlert
        open={Boolean(error && !openModal && !openRegisterModal)}
        message={error || ''}
        severity='error'
        onClose={() => setError(null)}
      />
      {/* Main Table Card */}
      <Card sx={{ borderRadius: '16px', border: '1px solid #DFE7E0', maxWidth: '100%' }}>
        <Box sx={{ p: 4, pb: 2, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <Typography variant='h6' sx={{ fontWeight: 700 }}>Daftar Pohon Terdaftar</Typography>
            <Chip label={`${trees.length} Pohon Terdaftar`} size='small' color='success' sx={{ fontWeight: 600 }} />
          </Box>
        </Box>
        <TableContainer sx={{ maxWidth: '100%', overflowX: 'auto' }}>
          <Table sx={{ minWidth: 700 }}>
            <TableHead sx={{ bgcolor: 'action.hover' }}>
              <TableRow>
                <TableCell sx={{ fontWeight: 600 }}>Tag ID & Spesies</TableCell>
                <TableCell sx={{ fontWeight: 600 }}>Kawasan</TableCell>
                <TableCell sx={{ fontWeight: 600 }}>Dimensi (DBH / Tinggi)</TableCell>
                <TableCell sx={{ fontWeight: 600 }}>Kondisi Kesehatan</TableCell>
                <TableCell sx={{ fontWeight: 600 }}>Surveyor</TableCell>
                <TableCell sx={{ fontWeight: 600 }}>Status Adopsi & Review</TableCell>
                <TableCell align='right' sx={{ fontWeight: 600 }}>Aksi</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={7} align='center' sx={{ py: 6 }}>
                    <CircularProgress size={32} sx={{ color: '#176B4D', mb: 1 }} />
                    <Typography variant='body2' sx={{ color: 'text.secondary' }}>Memuat data inventaris pohon...</Typography>
                  </TableCell>
                </TableRow>
              ) : filteredTrees.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} align='center' sx={{ py: 6 }}>
                    <Typography variant='body2' sx={{ color: 'text.secondary' }}>Belum ada data pohon pada kategori ini.</Typography>
                  </TableCell>
                </TableRow>
              ) : (
                filteredTrees.map(row => (
                  <TableRow key={row.id} hover>
                    <TableCell>
                      <Typography variant='body2' sx={{ fontWeight: 700, color: 'text.primary' }}>
                        {row.speciesLocal}
                      </Typography>
                      <Typography variant='caption' sx={{ fontStyle: 'italic', color: 'text.secondary', display: 'block' }}>
                        {row.speciesLatin}
                      </Typography>
                      <Typography variant='caption' sx={{ color: '#176B4D', fontWeight: 600 }}>
                        {row.id}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant='body2'>{row.area}</Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant='body2'>DBH: {row.dbh}</Typography>
                      <Typography variant='caption' sx={{ color: 'text.secondary' }}>Tinggi: {row.height}</Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant='body2' sx={{ color: row.health.includes('Butuh') ? '#D99A25' : '#21865B', fontWeight: 500 }}>
                        {row.health}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant='body2'>{row.surveyor}</Typography>
                      <Typography variant='caption' sx={{ color: 'text.secondary' }}>{row.date}</Typography>
                    </TableCell>
                    <TableCell>
                      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5, alignItems: 'flex-start' }}>
                        {row.adoptionStatus === 'ADOPTED' && (
                          <Chip label='Sudah Diadopsi' size='small' sx={{ bgcolor: '#E8F2FA', color: '#3478C0', fontWeight: 600 }} />
                        )}
                        {row.adoptionStatus === 'RESERVED' && (
                          <Chip label='Dipesan' size='small' sx={{ bgcolor: '#FEF6E6', color: '#D99A25', fontWeight: 600 }} />
                        )}
                        {row.adoptionStatus === 'ELIGIBLE' && (
                          <Chip label='Siap Diadopsi' size='small' sx={{ bgcolor: '#E7F3EC', color: '#21865B', fontWeight: 600 }} />
                        )}
                        {row.status === 'VERIFIED' && (
                          <Typography variant='caption' sx={{ color: '#21865B', fontWeight: 600 }}>✓ Terverifikasi</Typography>
                        )}
                      </Box>
                    </TableCell>
                    <TableCell align='right'>
                      <Button
                        variant='outlined'
                        size='small'
                        onClick={() => handleReviewClick(row)}
                        sx={{ borderColor: '#176B4D', color: '#176B4D', textTransform: 'none', fontWeight: 600 }}
                      >
                        Periksa
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </Card>

      {/* Review Modal Dialog with Vertical Stepper & Activity Timeline (PRD Bagian 2.2) */}
      <Dialog open={openModal} onClose={() => setOpenModal(false)} maxWidth='sm' fullWidth>
        <DialogTitle sx={{ fontWeight: 700, color: 'text.primary' }}>
          Verifikasi Bertahap & Riwayat Siklus Hidup Pohon
        </DialogTitle>
        <DialogContent dividers sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
          {error && <Alert severity='error'>{error}</Alert>}
          <TextField label='Catatan keputusan (minimal 5 karakter)' multiline minRows={2} value={notes} onChange={e => setNotes(e.target.value)} />
          {selectedTree && (
            <>
              <Box sx={{ p: 2, bgcolor: 'action.hover', borderRadius: '10px', border: '1px solid #C6E3D2' }}>
                <Typography variant='subtitle1' sx={{ fontWeight: 700, color: '#176B4D' }}>
                  {selectedTree.speciesLocal} ({selectedTree.speciesLatin})
                </Typography>
                <Typography variant='caption' sx={{ color: 'text.secondary' }}>
                  ID: {selectedTree.id} • Lokasi: {selectedTree.area}
                </Typography>
              </Box>

              {/* Quick Status Availability & Publish Controls */}
              {canReview && (
                <Box sx={{ p: 2, bgcolor: '#F0F7F3', borderRadius: '10px', border: '1px solid #C6E3D2', display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                  <Typography variant='caption' sx={{ fontWeight: 700, color: '#176B4D', textTransform: 'uppercase' }}>
                    Aksi Cepat Ketersediaan Adopsi (Database Backend)
                  </Typography>
                  <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                    <Button
                      size='small'
                      variant={selectedTree.adoptionStatus === 'ELIGIBLE' ? 'contained' : 'outlined'}
                      onClick={() => handleUpdateAvailability(selectedTree.rawId, 'ELIGIBLE')}
                      sx={{ textTransform: 'none', fontSize: '0.75rem', bgcolor: selectedTree.adoptionStatus === 'ELIGIBLE' ? '#21865B' : undefined }}
                    >
                      Tersedia / Siap Adopsi
                    </Button>
                    <Button
                      size='small'
                      variant={selectedTree.adoptionStatus === 'RESERVED' ? 'contained' : 'outlined'}
                      onClick={() => handleUpdateAvailability(selectedTree.rawId, 'RESERVED')}
                      sx={{ textTransform: 'none', fontSize: '0.75rem', color: '#D99A25', borderColor: '#D99A25', bgcolor: selectedTree.adoptionStatus === 'RESERVED' ? '#FEF6E6' : undefined }}
                    >
                      Dipesan (Reserved)
                    </Button>
                    <Button
                      size='small'
                      variant={selectedTree.adoptionStatus === 'ADOPTED' ? 'contained' : 'outlined'}
                      onClick={() => handleUpdateAvailability(selectedTree.rawId, 'ADOPTED')}
                      sx={{ textTransform: 'none', fontSize: '0.75rem', color: '#3478C0', borderColor: '#3478C0', bgcolor: selectedTree.adoptionStatus === 'ADOPTED' ? '#E8F2FA' : undefined }}
                    >
                      Sudah Diadopsi
                    </Button>
                    <Button
                      size='small'
                      variant={selectedTree.adoptionStatus === 'UNAVAILABLE' ? 'contained' : 'outlined'}
                      onClick={() => handleUpdateAvailability(selectedTree.rawId, 'UNAVAILABLE')}
                      sx={{ textTransform: 'none', fontSize: '0.75rem', color: '#888', borderColor: '#bbb' }}
                    >
                      Nonaktif
                    </Button>
                  </Box>
                  <Button
                    size='small'
                    variant='outlined'
                    startIcon={<i className='ri-broadcast-line' />}
                    onClick={() => handlePublishTree(selectedTree.rawId)}
                    sx={{ textTransform: 'none', fontWeight: 600, color: '#176B4D', borderColor: '#176B4D', alignSelf: 'flex-start' }}
                  >
                    Publikasikan ke Katalog Adopter Publik
                  </Button>
                </Box>
              )}

              {/* Vertical Stepper & Activity Timeline (PRD 2.2) */}
              <Box sx={{ pl: 1 }}>
                {[
                  {
                    step: 'Langkah 1 — Data Dasar & Taksonomi',
                    desc: `Spesies: ${selectedTree.speciesLocal} (${selectedTree.speciesLatin}) • Dimensi DBH ${selectedTree.dbh}, Tinggi ${selectedTree.height}`
                  },
                  {
                    step: 'Langkah 2 — Validasi Titik Koordinat Geospasial',
                    desc: `Koordinat GPS (${selectedTree.lat}, ${selectedTree.lng}) — periksa kesesuaian dengan batas kawasan pada peta`
                  },
                  {
                    step: 'Langkah 3 — Pemeriksaan Bukti Foto & Tag QR Fisik',
                    desc: selectedTree.notes
                  },
                  {
                    step: 'Langkah 4 — Keputusan Kelayakan Katalog Adopsi',
                    desc: `Status Saat Ini: ${selectedTree.adoptionStatus} (${selectedTree.health})`
                  }
                ].map((st, i) => (
                  <Box key={i} sx={{ display: 'flex', gap: 2, pb: i === 3 ? 0 : 2 }}>
                    <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                      <Box
                        sx={{
                          width: 22,
                          height: 22,
                          borderRadius: '50%',
                          bgcolor: '#176B4D',
                          color: '#ffffff',
                          fontSize: '0.7rem',
                          fontWeight: 700,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center'
                        }}
                      >
                        {i + 1}
                      </Box>
                      {i < 3 && <Box sx={{ width: 2, flex: 1, bgcolor: '#C6E3D2', my: 0.5 }} />}
                    </Box>
                    <Box>
                      <Typography variant='body2' sx={{ fontWeight: 700, color: 'text.primary' }}>{st.step}</Typography>
                      <Typography variant='caption' sx={{ color: 'text.secondary' }}>{st.desc}</Typography>
                    </Box>
                  </Box>
                ))}
              </Box>
            </>
          )}
        </DialogContent>
        <DialogActions sx={{ p: 3, gap: 1 }}>
          <Button onClick={() => setOpenModal(false)} sx={{ textTransform: 'none', color: 'text.secondary' }}>
            Tutup
          </Button>
          <Button
            variant='outlined'
            disabled={!canReview || saving || notes.trim().length < 5}
            onClick={() => submitReview('REVISION_REQUIRED')}
            sx={{ borderColor: '#D94B4B', color: '#D94B4B', textTransform: 'none' }}
          >
            Minta Revisi Lapangan
          </Button>
          <Button
            variant='contained'
            disabled={!canReview || saving || notes.trim().length < 5}
            onClick={() => submitReview('APPROVED')}
            sx={{ bgcolor: '#176B4D', color: '#ffffff', textTransform: 'none', fontWeight: 600, '&:hover': { bgcolor: '#104D39' } }}
          >
            Setujui (Siap Adopsi)
          </Button>
        </DialogActions>
      </Dialog>
      {/* Dialog Pendaftaran Pohon Manual (Backoffice) */}
      <Dialog open={openRegisterModal} onClose={() => setOpenRegisterModal(false)} maxWidth='sm' fullWidth>
        <form onSubmit={handleRegisterTreeSubmit}>
          <DialogTitle sx={{ fontWeight: 700, color: 'text.primary' }}>
            Daftarkan Pohon Baru ke Inventaris
          </DialogTitle>
          <DialogContent dividers sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
            {error && <Alert severity='error'>{error}</Alert>}
            <Typography variant='caption' sx={{ color: 'text.secondary' }}>
              Fitur input sensus pohon mandiri oleh Area Owner / Superadmin dengan sinkronisasi langsung ke database geospasial.
            </Typography>

            <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 2 }}>
              <TextField
                select
                label='Kawasan Konservasi *'
                value={regAreaId}
                onChange={e => setRegAreaId(e.target.value)}
                required
                fullWidth
              >
                {availableAreas.map(a => (
                  <MenuItem key={a.id} value={a.id}>{a.name}</MenuItem>
                ))}
              </TextField>

              <TextField
                select
                label='Spesies Pohon *'
                value={regSpeciesId}
                onChange={e => setRegSpeciesId(e.target.value)}
                required
                fullWidth
              >
                {availableSpecies.map(s => (
                  <MenuItem key={s.id} value={s.id}>{s.localName} ({s.scientificName})</MenuItem>
                ))}
              </TextField>
            </Box>

            <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 2 }}>
              <TextField
                label='Kode Pohon (Opsional)'
                placeholder='KNP-MRG-006'
                value={regTreeCode}
                onChange={e => setRegTreeCode(e.target.value)}
                fullWidth
              />
              <TextField
                label='Tag Barcode / QR UID'
                placeholder='BC-MRG-006'
                value={regBarcode}
                onChange={e => setRegBarcode(e.target.value)}
                fullWidth
              />
            </Box>

            <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 2 }}>
              <TextField
                label='Latitude (GPS) *'
                type='number'
                value={regLat}
                onChange={e => setRegLat(e.target.value)}
                required
                fullWidth
              />
              <TextField
                label='Longitude (GPS) *'
                type='number'
                value={regLng}
                onChange={e => setRegLng(e.target.value)}
                required
                fullWidth
              />
            </Box>

            <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 2 }}>
              <TextField
                label='DBH (cm)'
                type='number'
                value={regDbh}
                onChange={e => setRegDbh(e.target.value)}
                fullWidth
              />
              <TextField
                label='Tinggi (m)'
                type='number'
                value={regHeight}
                onChange={e => setRegHeight(e.target.value)}
                fullWidth
              />
              <TextField
                select
                label='Kondisi'
                value={regHealth}
                onChange={e => setRegHealth(e.target.value)}
                fullWidth
              >
                <MenuItem value='HEALTHY'>Sehat</MenuItem>
                <MenuItem value='ATTENTION'>Butuh Perhatian</MenuItem>
                <MenuItem value='CRITICAL'>Kritis</MenuItem>
              </TextField>
            </Box>
          </DialogContent>
          <DialogActions sx={{ p: 3, gap: 1 }}>
            <Button onClick={() => setOpenRegisterModal(false)} sx={{ textTransform: 'none', color: 'text.secondary' }}>
              Batal
            </Button>
            <Button
              type='submit'
              variant='contained'
              disabled={saving}
              sx={{ bgcolor: '#176B4D', color: '#fff', textTransform: 'none', fontWeight: 600, '&:hover': { bgcolor: '#104D39' } }}
            >
              {saving ? 'Menyimpan...' : 'Simpan Pohon'}
            </Button>
          </DialogActions>
        </form>
      </Dialog>
    </Box>
  )
}
