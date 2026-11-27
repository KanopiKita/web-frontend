'use client'

import { useState, useEffect } from 'react'
import Card from '@mui/material/Card'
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
import Box from '@mui/material/Box'
import Dialog from '@mui/material/Dialog'
import DialogTitle from '@mui/material/DialogTitle'
import DialogContent from '@mui/material/DialogContent'
import DialogActions from '@mui/material/DialogActions'
import TextField from '@mui/material/TextField'
import MenuItem from '@mui/material/MenuItem'
import CircularProgress from '@mui/material/CircularProgress'
import Alert from '@mui/material/Alert'
import ToastAlert from '@/components/shared/ToastAlert'
import { KanopiApi } from '@/libs/apiClient'

export default function MasterOrganizationsPage() {
  const [orgs, setOrgs] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [openModal, setOpenModal] = useState(false)
  const [name, setName] = useState('')
  const [orgType, setOrgType] = useState<'COMMUNITY' | 'NGO' | 'GOVERNMENT' | 'CORPORATE'>('COMMUNITY')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [website, setWebsite] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null)

  // Edit State
  const [openEditModal, setOpenEditModal] = useState(false)
  const [editId, setEditId] = useState('')
  const [editName, setEditName] = useState('')
  const [editType, setEditType] = useState<'COMMUNITY' | 'NGO' | 'GOVERNMENT' | 'CORPORATE'>('COMMUNITY')
  const [editEmail, setEditEmail] = useState('')
  const [editPhone, setEditPhone] = useState('')
  const [editWebsite, setEditWebsite] = useState('')

  // Members Management State
  const [openMembersModal, setOpenMembersModal] = useState(false)
  const [selectedOrg, setSelectedOrg] = useState<any>(null)
  const [members, setMembers] = useState<any[]>([])
  const [allUsers, setAllUsers] = useState<any[]>([])
  const [newMemberUserId, setNewMemberUserId] = useState('')
  const [newMemberRole, setNewMemberRole] = useState('SURVEYOR')
  const [loadingMembers, setLoadingMembers] = useState(false)

  const handleOpenEdit = (org: any) => {
    setEditId(org.id)
    setEditName(org.name)
    setEditType(org.type || 'COMMUNITY')
    setEditEmail(org.contact?.email || '')
    setEditPhone(org.contact?.phone || '')
    setEditWebsite(org.contact?.website || '')
    setOpenEditModal(true)
  }

  const handleUpdateOrgSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitting(true)
    setFeedback(null)
    try {
      await KanopiApi.updateOrganization(editId, {
        name: editName.trim(),
        type: editType,
        contact: {
          ...(editEmail.trim() ? { email: editEmail.trim() } : {}),
          ...(editPhone.trim() ? { phone: editPhone.trim() } : {}),
          ...(editWebsite.trim() ? { website: editWebsite.trim() } : {})
        }
      })
      setOpenEditModal(false)
      setFeedback({ type: 'success', message: `Data organisasi "${editName}" berhasil diperbarui!` })
      await fetchOrgs()
    } catch (err: any) {
      setFeedback({ type: 'error', message: err?.message || 'Gagal memperbarui organisasi.' })
    } finally {
      setSubmitting(false)
    }
  }

  const handleOpenMembers = async (org: any) => {
    setSelectedOrg(org)
    setOpenMembersModal(true)
    setLoadingMembers(true)
    try {
      const [membersRes, usersRes] = await Promise.all([
        KanopiApi.getOrgMembers(org.id).catch(() => []),
        KanopiApi.getUsers().catch(() => [])
      ])
      if (Array.isArray(membersRes)) setMembers(membersRes)
      if (Array.isArray(usersRes)) {
        setAllUsers(usersRes)
        if (usersRes.length > 0 && !newMemberUserId) setNewMemberUserId(usersRes[0].id)
      }
    } catch (err: any) {
      setFeedback({ type: 'error', message: err?.message || 'Gagal memuat anggota organisasi.' })
    } finally {
      setLoadingMembers(false)
    }
  }

  const handleAddMember = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedOrg || !newMemberUserId) return
    setSubmitting(true)
    try {
      const roles = await KanopiApi.getRoles()
      const role = roles.find(item => item.code === newMemberRole)
      if (!role) throw new Error('Role tidak tersedia. Muat ulang katalog role.')
      await KanopiApi.setOrgMembership(selectedOrg.id, newMemberUserId, { role_id: role.id, status: 'active' })
      setFeedback({ type: 'success', message: 'Anggota staf baru berhasil ditugaskan ke organisasi!' })
      const updated = await KanopiApi.getOrgMembers(selectedOrg.id).catch(() => [])
      if (Array.isArray(updated)) setMembers(updated)
    } catch (err: any) {
      setFeedback({ type: 'error', message: err?.message || 'Gagal menambahkan anggota ke organisasi.' })
    } finally {
      setSubmitting(false)
    }
  }

  const handleExportCsv = () => {
    const headers = ['ID,Nama Organisasi,Tipe Entitas,Email,Telepon,Website,Status Verifikasi']
    const rows = orgs.map(o =>
      `"${o.id}","${o.name}","${o.type}","${o.contact?.email || '-'}","${o.contact?.phone || '-'}","${o.contact?.website || '-'}","${o.verifyStatus || 'PENDING'}"`
    )
    const csvContent = 'data:text/csv;charset=utf-8,' + [headers, ...rows].join('\n')
    const encodedUri = encodeURI(csvContent)
    const link = document.createElement('a')
    link.setAttribute('href', encodedUri)
    link.setAttribute('download', 'daftar-organisasi-mitra.csv')
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  const fetchOrgs = async () => {
    setLoading(true)
    try {
      const res = await KanopiApi.getOrganizations()
      if (Array.isArray(res)) {
        setOrgs(res)
      }
    } catch (err) {
      console.error('Error fetching organizations:', err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchOrgs()
  }, [])

  const handleCreateOrg = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim()) return
    setSubmitting(true)
    setFeedback(null)
    try {
      await KanopiApi.createOrganization({
        name: name.trim(),
        type: orgType,
        contact: {
          ...(email.trim() ? { email: email.trim() } : {}),
          ...(phone.trim() ? { phone: phone.trim() } : {}),
          ...(website.trim() ? { website: website.trim() } : {})
        }
      })
      setOpenModal(false)
      setName('')
      setEmail('')
      setPhone('')
      setWebsite('')
      setFeedback({ type: 'success', message: `Organisasi "${name}" berhasil didaftarkan!` })
      await fetchOrgs()
    } catch (err: any) {
      setFeedback({ type: 'error', message: err?.message || 'Gagal menambahkan organisasi.' })
    } finally {
      setSubmitting(false)
    }
  }

  const handleVerifyOrg = async (id: string, orgName: string, status: 'VERIFIED' | 'REJECTED') => {
    try {
      await KanopiApi.verifyOrganization(id, status)
      setFeedback({ type: 'success', message: `Status organisasi "${orgName}" diperbarui menjadi ${status}.` })
      await fetchOrgs()
    } catch (err: any) {
      setFeedback({ type: 'error', message: err?.message || 'Gagal memverifikasi organisasi.' })
    }
  }

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 5, maxWidth: '100%' }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 2 }}>
        <Box sx={{ flex: '1 1 320px' }}>
          <Typography variant='h5' sx={{ fontWeight: 700, color: 'text.primary' }}>
            Master Organisasi & Lembaga Pengelola Kawasan
          </Typography>
          <Typography variant='body2' sx={{ color: 'text.secondary', mt: 0.5 }}>
            Manajemen yayasan konservasi, LPHA hutan adat, instansi pemerintah, dan mitra CSR korporasi.
          </Typography>
        </Box>
        <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
          <Button
            variant='outlined'
            startIcon={<i className='ri-download-2-line' />}
            onClick={handleExportCsv}
            sx={{ borderColor: '#176B4D', color: '#176B4D', textTransform: 'none', fontWeight: 600 }}
          >
            Ekspor Data (CSV)
          </Button>
          <Button
            variant='contained'
            startIcon={<i className='ri-building-2-line' />}
            onClick={() => setOpenModal(true)}
            sx={{ bgcolor: '#176B4D', color: '#ffffff', fontWeight: 600 }}
          >
            Tambah Organisasi Mitra
          </Button>
        </Box>
      </Box>

      <ToastAlert
        open={Boolean(feedback)}
        message={feedback?.message || ''}
        severity={feedback?.type || 'info'}
        onClose={() => setFeedback(null)}
      />

      <Card sx={{ borderRadius: '16px', border: '1px solid #DFE7E0' }}>
        <CardHeader
          title={
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
              <Typography variant='h6' sx={{ fontWeight: 700 }}>Daftar Organisasi Terdaftar</Typography>
              <Chip label={`${orgs.length} Organisasi Terdaftar`} size='small' color='success' sx={{ fontWeight: 600 }} />
            </Box>
          }
        />
        <TableContainer>
          <Table sx={{ minWidth: 700 }}>
            <TableHead>
              <TableRow>
                <TableCell>Nama Organisasi / Lembaga</TableCell>
                <TableCell>Tipe Entitas</TableCell>
                <TableCell>Kontak Resmi</TableCell>
                <TableCell>Status Verifikasi</TableCell>
                <TableCell align='right'>Aksi Verifikasi</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={5} align='center' sx={{ py: 6 }}>
                    <CircularProgress size={30} sx={{ color: '#176B4D', mb: 1 }} />
                    <Typography variant='body2' sx={{ color: 'text.secondary' }}>Memuat daftar organisasi dari backend...</Typography>
                  </TableCell>
                </TableRow>
              ) : (
                orgs.map(org => (
                  <TableRow key={org.id} hover>
                    <TableCell>
                      <Typography variant='body2' sx={{ fontWeight: 700, color: 'text.primary' }}>{org.name}</Typography>
                      <Typography variant='caption' sx={{ color: '#176B4D' }}>ID: {org.id}</Typography>
                    </TableCell>
                    <TableCell>
                      <Chip label={org.type} size='small' sx={{ bgcolor: '#E8F2FA', color: '#3478C0', fontWeight: 700 }} />
                    </TableCell>
                    <TableCell>
                      <Typography variant='body2'>{org.contact?.email || 'info@kanopikita.id'}</Typography>
                      <Typography variant='caption' sx={{ color: 'text.secondary' }}>{org.contact?.phone || '+6281234567890'}</Typography>
                    </TableCell>
                    <TableCell>
                      {org.verifyStatus === 'VERIFIED' ? (
                        <Chip label='VERIFIED' size='small' sx={{ bgcolor: '#E7F3EC', color: '#21865B', fontWeight: 700 }} />
                      ) : (
                        <Chip label={org.verifyStatus || 'PENDING'} size='small' sx={{ bgcolor: '#FEF6E6', color: '#D99A25', fontWeight: 700 }} />
                      )}
                    </TableCell>
                    <TableCell align='right'>
                      <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 1, alignItems: 'center' }}>
                        <Button
                          size='small'
                          variant='outlined'
                          onClick={() => handleOpenEdit(org)}
                          sx={{ borderColor: '#21865B', color: '#21865B', textTransform: 'none', fontWeight: 600 }}
                        >
                          Edit
                        </Button>
                        <Button
                          size='small'
                          variant='outlined'
                          onClick={() => handleOpenMembers(org)}
                          sx={{ borderColor: '#3478C0', color: '#3478C0', textTransform: 'none', fontWeight: 600 }}
                        >
                          Anggota
                        </Button>
                        {org.verifyStatus !== 'VERIFIED' ? (
                          <Button
                            size='small'
                            variant='contained'
                            onClick={() => handleVerifyOrg(org.id, org.name, 'VERIFIED')}
                            sx={{ bgcolor: '#176B4D', color: '#ffffff', fontWeight: 600 }}
                          >
                            Verifikasi
                          </Button>
                        ) : (
                          <Chip label='Terverifikasi' size='small' variant='outlined' color='success' />
                        )}
                      </Box>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </Card>

      {/* Modal Tambah Organisasi */}
      <Dialog open={openModal} onClose={() => setOpenModal(false)} maxWidth='sm' fullWidth>
        <form onSubmit={handleCreateOrg}>
          <DialogTitle sx={{ fontWeight: 700 }}>Daftarkan Organisasi / Mitra Baru</DialogTitle>
          <DialogContent dividers sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
            <TextField
              fullWidth
              label='Nama Resmi Organisasi / Lembaga'
              placeholder='Contoh: Lembaga Pengelola Hutan Desa Muara Gembong'
              value={name}
              onChange={e => setName(e.target.value)}
              required
            />
            <TextField
              select
              fullWidth
              label='Kategori Organisasi'
              value={orgType}
              onChange={e => setOrgType(e.target.value as any)}
            >
              <MenuItem value='COMMUNITY'>COMMUNITY — Masyarakat Adat / Kelompok Tani Hutan</MenuItem>
              <MenuItem value='NGO'>NGO — Yayasan / Lembaga Konservasi</MenuItem>
              <MenuItem value='CORPORATE'>CORPORATE — Mitra CSR Korporasi</MenuItem>
              <MenuItem value='GOVERNMENT'>GOVERNMENT — Instansi Pemerintah / UPTD</MenuItem>
            </TextField>
            <TextField
              fullWidth
              type='email'
              label='Email Kontak Resmi'
              placeholder='kontak@organisasi.or.id'
              value={email}
              onChange={e => setEmail(e.target.value)}
            />
            <TextField
              fullWidth
              label='Nomor Telepon Sekretariat'
              placeholder='+628123456789'
              value={phone}
              onChange={e => setPhone(e.target.value)}
            />
            <TextField
              fullWidth
              label='Website Resmi (URL Lengkap)'
              placeholder='https://kanopikita.id'
              value={website}
              onChange={e => setWebsite(e.target.value)}
            />
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setOpenModal(false)} sx={{ color: 'text.secondary' }}>Batal</Button>
            <Button type='submit' variant='contained' disabled={submitting} sx={{ bgcolor: '#176B4D', color: '#ffffff', fontWeight: 600 }}>
              {submitting ? 'Menyimpan...' : 'Simpan Organisasi'}
            </Button>
          </DialogActions>
        </form>
      </Dialog>
      {/* Modal Edit Organisasi */}
      <Dialog open={openEditModal} onClose={() => setOpenEditModal(false)} maxWidth='sm' fullWidth>
        <form onSubmit={handleUpdateOrgSubmit}>
          <DialogTitle sx={{ fontWeight: 700 }}>Edit Profil Organisasi Mitra</DialogTitle>
          <DialogContent dividers sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
            <TextField
              fullWidth
              label='Nama Resmi Organisasi *'
              value={editName}
              onChange={e => setEditName(e.target.value)}
              required
            />
            <TextField
              select
              fullWidth
              label='Kategori Organisasi'
              value={editType}
              onChange={e => setEditType(e.target.value as any)}
            >
              <MenuItem value='COMMUNITY'>COMMUNITY — Masyarakat Adat / Kelompok Tani Hutan</MenuItem>
              <MenuItem value='NGO'>NGO — Yayasan / Lembaga Konservasi</MenuItem>
              <MenuItem value='CORPORATE'>CORPORATE — Mitra CSR Korporasi</MenuItem>
              <MenuItem value='GOVERNMENT'>GOVERNMENT — Instansi Pemerintah / UPTD</MenuItem>
            </TextField>
            <TextField
              fullWidth
              type='email'
              label='Email Kontak Resmi'
              value={editEmail}
              onChange={e => setEditEmail(e.target.value)}
            />
            <TextField
              fullWidth
              label='Nomor Telepon Sekretariat'
              value={editPhone}
              onChange={e => setEditPhone(e.target.value)}
            />
            <TextField
              fullWidth
              label='Website Resmi (URL Lengkap)'
              value={editWebsite}
              onChange={e => setEditWebsite(e.target.value)}
            />
          </DialogContent>
          <DialogActions sx={{ p: 2.5 }}>
            <Button onClick={() => setOpenEditModal(false)} sx={{ color: 'text.secondary' }}>Batal</Button>
            <Button type='submit' variant='contained' disabled={submitting} sx={{ bgcolor: '#176B4D', color: '#ffffff', fontWeight: 600 }}>
              {submitting ? 'Menyimpan...' : 'Perbarui Organisasi'}
            </Button>
          </DialogActions>
        </form>
      </Dialog>

      {/* Modal Kelola Anggota Organisasi */}
      <Dialog open={openMembersModal} onClose={() => setOpenMembersModal(false)} maxWidth='md' fullWidth>
        <DialogTitle sx={{ fontWeight: 700 }}>
          Kelola Anggota Staf & Surveyor ({selectedOrg?.name})
        </DialogTitle>
        <DialogContent dividers sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
          <form onSubmit={handleAddMember} style={{ display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}>
            <TextField
              select
              label='Pilih Akun Pengguna *'
              value={newMemberUserId}
              onChange={e => setNewMemberUserId(e.target.value)}
              size='small'
              sx={{ minWidth: 260 }}
              required
            >
              {allUsers.map(u => (
                <MenuItem key={u.id} value={u.id}>{u.name} ({u.email})</MenuItem>
              ))}
            </TextField>
            <TextField
              select
              label='Peran di Organisasi *'
              value={newMemberRole}
              onChange={e => setNewMemberRole(e.target.value)}
              size='small'
              sx={{ minWidth: 160 }}
              required
            >
              <MenuItem value='SURVEYOR'>SURVEYOR</MenuItem>
              <MenuItem value='AREA_OWNER'>AREA_OWNER</MenuItem>
              <MenuItem value='SUPERADMIN'>SUPERADMIN</MenuItem>
            </TextField>
            <Button
              type='submit'
              variant='contained'
              disabled={submitting}
              sx={{ bgcolor: '#21865B', color: '#ffffff', textTransform: 'none', fontWeight: 600, height: 40 }}
            >
              + Tugaskan ke Organisasi
            </Button>
          </form>

          <Typography variant='subtitle2' sx={{ fontWeight: 700, mt: 1 }}>Daftar Anggota Aktif Lembaga:</Typography>
          {loadingMembers ? (
            <Box sx={{ py: 3, textAlign: 'center' }}><CircularProgress size={24} sx={{ color: '#176B4D' }} /></Box>
          ) : members.length === 0 ? (
            <Typography variant='body2' sx={{ color: 'text.secondary', fontStyle: 'italic' }}>
              Belum ada anggota staf yang ditugaskan ke lembaga ini. Gunakan form di atas untuk menugaskan surveyor/staf.
            </Typography>
          ) : (
            <TableContainer sx={{ border: '1px solid #DFE7E0', borderRadius: '8px' }}>
              <Table size='small'>
                <TableHead sx={{ bgcolor: 'action.hover' }}>
                  <TableRow>
                    <TableCell sx={{ fontWeight: 600 }}>Nama Anggota</TableCell>
                    <TableCell sx={{ fontWeight: 600 }}>Email</TableCell>
                    <TableCell sx={{ fontWeight: 600 }}>Role Organisasi</TableCell>
                    <TableCell sx={{ fontWeight: 600 }}>Status</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {members.map((m, idx) => (
                    <TableRow key={idx} hover>
                      <TableCell sx={{ fontWeight: 600 }}>{m.user?.name || m.name || 'Anggota Staf'}</TableCell>
                      <TableCell>{m.user?.email || m.email || '-'}</TableCell>
                      <TableCell><Chip label={m.role?.code || m.roleCode || 'SURVEYOR'} size='small' color='success' /></TableCell>
                      <TableCell><Chip label={m.status || 'active'} size='small' variant='outlined' /></TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          )}
        </DialogContent>
        <DialogActions sx={{ p: 2.5 }}>
          <Button onClick={() => setOpenMembersModal(false)} sx={{ textTransform: 'none', color: 'text.secondary' }}>
            Tutup
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  )
}
