'use client'

import { useState, useEffect } from 'react'
import { usePathname, useRouter } from 'next/navigation'
import classnames from 'classnames'
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import Chip from '@mui/material/Chip'
import IconButton from '@mui/material/IconButton'
import Badge from '@mui/material/Badge'
import Popover from '@mui/material/Popover'
import List from '@mui/material/List'
import ListItem from '@mui/material/ListItem'
import ListItemText from '@mui/material/ListItemText'
import Divider from '@mui/material/Divider'
import Button from '@mui/material/Button'
import Dialog from '@mui/material/Dialog'
import DialogTitle from '@mui/material/DialogTitle'
import DialogContent from '@mui/material/DialogContent'
import TextField from '@mui/material/TextField'
import InputAdornment from '@mui/material/InputAdornment'

// Component Imports
import NavToggle from './NavToggle'
import ModeDropdown from '@components/layout/shared/ModeDropdown'
import UserDropdown from '@components/layout/shared/UserDropdown'

// Util & API Imports
import { verticalLayoutClasses } from '@layouts/utils/layoutClasses'
import { KanopiApi } from '@/libs/apiClient'
import { useAccess } from '@/features/access/hooks/useAccess'
import { findMenuSectionLabel, findPageMenu, flattenPageMenus, isRouteAllowed } from '@/features/access/lib'


const NavbarContent = () => {
  const pathname = usePathname()
  const router = useRouter()
  const { access } = useAccess()
  const roleLabel = access?.roles[0]?.name ?? access?.roles[0]?.code ?? 'Pengguna'
  const [notifAnchor, setNotifAnchor] = useState<HTMLElement | null>(null)
  const [roleAnchor, setRoleAnchor] = useState<HTMLElement | null>(null)
  const [searchOpen, setSearchOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [liveTrees, setLiveTrees] = useState<any[]>([])
  const [notifications, setNotifications] = useState<any[]>([])

  const fetchNotifications = () => {
    KanopiApi.getNotifications()
      .then(res => {
        if (Array.isArray(res)) setNotifications(res)
      })
      .catch(() => {})
  }

  useEffect(() => {
    fetchNotifications()
  }, [pathname])

  const currentPage = findPageMenu(access?.menus ?? [], pathname)
  const currentMeta = {
    section: findMenuSectionLabel(access?.menus ?? [], pathname),
    title: currentPage?.label ?? 'Pusat Kendali Konservasi'
  }

  useEffect(() => {
    if (searchOpen && liveTrees.length === 0) {
      KanopiApi.getPublicTrees()
        .then(res => {
          if (Array.isArray(res)) setLiveTrees(res)
        })
        .catch(() => {})
    }
  }, [searchOpen, liveTrees.length])

  const navItems = flattenPageMenus(access?.menus ?? []).map(item => ({
    label: item.label,
    href: item.href as string,
    icon: item.icon ?? 'ri-circle-fill',
    category: findMenuSectionLabel(access?.menus ?? [], item.href as string)
  }))

  const filteredNav = navItems.filter(
    item =>
      isRouteAllowed(access, item.href) &&
      (item.label.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.category.toLowerCase().includes(searchQuery.toLowerCase()))
  )

  const filteredTrees = liveTrees.filter(
    t =>
      (t.treeCode || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      (t.species?.localName || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      (t.species?.scientificName || '').toLowerCase().includes(searchQuery.toLowerCase())
  )

  return (
    <div
      className={classnames(
        verticalLayoutClasses.navbarContent,
        'flex items-center justify-between gap-4 is-full'
      )}
    >
      {/* Left: Nav Toggle, Dynamic Breadcrumb & Global Search Bar */}
      <div className='flex items-center gap-3 min-w-0 flex-1'>
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            borderRadius: '10px',
            transition: 'all 0.2s ease',
            '&:hover': {
              bgcolor: 'rgba(23, 107, 77, 0.08)',
              transform: 'scale(1.05)'
            }
          }}
        >
          <NavToggle />
        </Box>
        <Box sx={{ display: { xs: 'none', sm: 'flex' }, flexDirection: 'column', minWidth: 0, mr: 2 }}>
          <Typography
            variant='caption'
            sx={{
              color: '#176B4D',
              fontWeight: 800,
              textTransform: 'uppercase',
              letterSpacing: '0.06em',
              lineHeight: 1.2,
              fontSize: '0.7rem'
            }}
          >
            {currentMeta.section}
          </Typography>
          <Typography
            variant='subtitle1'
            sx={{
              fontWeight: 700,
              color: 'text.primary',
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              fontSize: '0.98rem'
            }}
          >
            {currentMeta.title}
          </Typography>
        </Box>

        {/* Global Search Trigger Bar with modern hover & shortcut badge */}
        <Box
          onClick={() => setSearchOpen(true)}
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 1.5,
            px: 2.2,
            py: 0.9,
            borderRadius: '12px',
            bgcolor: 'action.hover',
            border: '1px solid',
            borderColor: 'divider',
            cursor: 'pointer',
            maxWidth: 320,
            flex: { xs: '0 0 auto', md: '1 1 240px' },
            transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
            '&:hover': {
              borderColor: '#176B4D',
              bgcolor: 'rgba(23, 107, 77, 0.04)',
              boxShadow: '0 4px 14px rgba(23, 107, 77, 0.12)',
              transform: 'translateY(-1px)',
              '& .search-icon': {
                color: '#21865B',
                transform: 'scale(1.1)'
              }
            }
          }}
        >
          <i
            className='ri-search-2-line search-icon'
            style={{ fontSize: '1.15rem', color: '#176B4D', transition: 'all 0.2s ease' }}
          />
          <Typography
            variant='caption'
            sx={{ display: { xs: 'none', md: 'block' }, color: 'text.secondary', fontWeight: 500, flex: 1, fontSize: '0.8rem' }}
          >
            Cari pohon, kawasan, modul...
          </Typography>
          <Chip
            label='⌘K / Cari'
            size='small'
            sx={{
              display: { xs: 'none', lg: 'inline-flex' },
              height: 22,
              fontSize: '0.68rem',
              bgcolor: 'background.paper',
              border: '1px solid',
              borderColor: 'divider',
              fontWeight: 700,
              boxShadow: '0 1px 3px rgba(0,0,0,0.06)'
            }}
          />
        </Box>
      </div>

      {/* Right: Map Credentials (Admin), Notifications, Mode, User Profile */}
      <div className='flex items-center gap-2.5'>
        {access?.is_superadmin && (
          <IconButton
            size='small'
            title='Kredensial Mapbox & Pengaturan Sistem'
            onClick={() => router.push('/dashboard/settings/system')}
            sx={{
              width: 38,
              height: 38,
              borderRadius: '10px',
              color: 'text.primary',
              transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
              border: '1px solid transparent',
              '&:hover': {
                bgcolor: 'rgba(23, 107, 77, 0.08)',
                borderColor: 'rgba(23, 107, 77, 0.2)',
                color: '#176B4D',
                transform: 'translateY(-1.5px)',
                boxShadow: '0 3px 10px rgba(0, 0, 0, 0.08)'
              }
            }}
          >
            <i className='ri-key-2-line' style={{ fontSize: '1.25rem' }} />
          </IconButton>
        )}

        <IconButton
          size='small'
          title='Notifikasi Operasional'
          onClick={e => setNotifAnchor(e.currentTarget)}
          sx={{
            width: 38,
            height: 38,
            borderRadius: '10px',
            color: 'text.primary',
            transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
            border: '1px solid transparent',
            '&:hover': {
              bgcolor: 'rgba(23, 107, 77, 0.08)',
              borderColor: 'rgba(23, 107, 77, 0.2)',
              color: '#176B4D',
              transform: 'translateY(-1.5px)',
              boxShadow: '0 3px 10px rgba(0, 0, 0, 0.08)'
            }
          }}
        >
          <Badge
            badgeContent={notifications.filter(n => !n.readAt).length}
            color='error'
            sx={{
              '& .MuiBadge-badge': {
                fontSize: '0.68rem',
                height: 18,
                minWidth: 18,
                fontWeight: 700
              }
            }}
          >
            <i className='ri-notification-3-line' style={{ fontSize: '1.25rem' }} />
          </Badge>
        </IconButton>

        <Popover
          open={Boolean(notifAnchor)}
          anchorEl={notifAnchor}
          onClose={() => setNotifAnchor(null)}
          anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
          transformOrigin={{ vertical: 'top', horizontal: 'right' }}
          slotProps={{ paper: { sx: { width: 360, borderRadius: '14px', mt: 1.5, boxShadow: '0 8px 24px rgba(0,0,0,0.12)' } } }}
        >
          <Box sx={{ px: 3, py: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Typography variant='subtitle1' sx={{ fontWeight: 700 }}>Notifikasi Operasional</Typography>
            <Chip
              label={`${notifications.filter(n => !n.readAt).length} Baru`}
              size='small'
              color='error'
              sx={{ height: 20, fontSize: '0.68rem', fontWeight: 700 }}
            />
          </Box>
          <Divider />
          <List disablePadding sx={{ maxHeight: 320, overflowY: 'auto' }}>
            {notifications.length > 0 ? (
              notifications.map(n => (
                <ListItem
                  key={n.id}
                  sx={{
                    px: 3,
                    py: 1.5,
                    cursor: 'pointer',
                    bgcolor: !n.readAt ? '#F0F9F4' : 'transparent',
                    '&:hover': { bgcolor: 'action.hover' }
                  }}
                  onClick={async () => {
                    if (!n.readAt) {
                      await KanopiApi.markNotificationRead(n.id).catch(() => {})
                      fetchNotifications()
                    }

                    if (n.action_url) {
                      setNotifAnchor(null)

                      if (n.action_url === '/onboarding') {
                        window.dispatchEvent(new Event('kanopi:open-onboarding'))
                      } else {
                        router.push(n.action_url)
                      }
                    }
                  }}
                >
                  <ListItemText
                    primary={
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <Typography variant='body2' sx={{ fontWeight: !n.readAt ? 700 : 500, color: 'text.primary' }}>
                          {n.title || 'Pemberitahuan Sistem'}
                        </Typography>
                        {!n.readAt && <span style={{ width: 8, height: 8, borderRadius: '50%', backgroundColor: '#21865B' }} />}
                      </Box>
                    }
                    secondary={n.body || n.message || 'Pemberitahuan operasional baru'}
                  />
                </ListItem>
              ))
            ) : (
              <>
                {isRouteAllowed(access, '/dashboard/surveys') && (
                  <>
                    <ListItem
                      sx={{ px: 3, py: 1.5, cursor: 'pointer', '&:hover': { bgcolor: 'action.hover' } }}
                      onClick={() => {
                        setNotifAnchor(null)
                        router.push('/dashboard/surveys')
                      }}
                    >
                      <ListItemText
                        primary={<Typography variant='body2' sx={{ fontWeight: 700 }}>2 Batch Survei Menunggu Review</Typography>}
                        secondary='Budi Field Surveyor mengirim BATCH-MRG-2026-01 & 02 dari Muara Gembong.'
                      />
                    </ListItem>
                    <Divider component='li' />
                  </>
                )}
                <ListItem
                  sx={{ px: 3, py: 1.5, cursor: 'pointer', '&:hover': { bgcolor: 'action.hover' } }}
                  onClick={() => {
                    setNotifAnchor(null)
                    router.push('/dashboard/incidents')
                  }}
                >
                  <ListItemText
                    primary={<Typography variant='body2' sx={{ fontWeight: 700, color: '#D94B4B' }}>Tiket Insiden Pohon KNP-MRG-003</Typography>}
                    secondary='Laporan kemiringan batang akibat gelombang pasang membutuhkan tindak lanjut.'
                  />
                </ListItem>
                {isRouteAllowed(access, '/dashboard/carbon-certificates') && (
                  <>
                    <Divider component='li' />
                    <ListItem
                      sx={{ px: 3, py: 1.5, cursor: 'pointer', '&:hover': { bgcolor: 'action.hover' } }}
                      onClick={() => {
                        setNotifAnchor(null)
                        router.push('/dashboard/carbon-certificates')
                      }}
                    >
                      <ListItemText
                        primary={<Typography variant='body2' sx={{ fontWeight: 700, color: '#21865B' }}>Sertifikat CERT-KNP-2026-0001 Terbit</Typography>}
                        secondary='Adopsi pohon Mahoni (KNP-MRG-004) oleh Siti Lestari telah terverifikasi.'
                      />
                    </ListItem>
                  </>
                )}
              </>
            )}
          </List>
          <Divider />
          <Box sx={{ p: 1.5, textAlign: 'center' }}>
            <Button
              size='small'
              fullWidth
              onClick={() => {
                setNotifAnchor(null)
                router.push(access?.is_superadmin ? '/dashboard/settings/audit-log' : '/dashboard')
              }}
              sx={{ color: '#176B4D', fontWeight: 700, textTransform: 'none' }}
            >
              {access?.is_superadmin ? 'Lihat Audit Log Aktivitas' : 'Kembali ke Dashboard'}
            </Button>
          </Box>
        </Popover>

        <ModeDropdown />
        <UserDropdown />
      </div>

      {/* Global Search Command Dialog */}
      <Dialog open={searchOpen} onClose={() => setSearchOpen(false)} maxWidth='sm' fullWidth>
        <DialogTitle sx={{ pb: 1.5 }}>
          <TextField
            autoFocus
            fullWidth
            size='small'
            placeholder='Ketik kode pohon (KNP-MRG), spesies, kawasan, atau nama menu...'
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            slotProps={{
              input: {
                startAdornment: (
                  <InputAdornment position='start'>
                    <i className='ri-search-2-line' style={{ color: '#176B4D' }} />
                  </InputAdornment>
                )
              }
            }}
          />
        </DialogTitle>
        <DialogContent dividers sx={{ maxHeight: 400, p: 0 }}>
          {filteredTrees.length > 0 && (
            <Box sx={{ p: 2, borderBottom: '1px solid', borderColor: 'divider' }}>
              <Typography variant='caption' sx={{ fontWeight: 700, color: '#176B4D', px: 1, display: 'block', mb: 1 }}>
                INVENTARIS POHON TERDAFTAR ({filteredTrees.length})
              </Typography>
              {filteredTrees.map(t => (
                <Box
                  key={t.id}
                  onClick={() => {
                    setSearchOpen(false)
                    router.push('/dashboard/trees')
                  }}
                  sx={{
                    p: 1.5,
                    borderRadius: '8px',
                    cursor: 'pointer',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    '&:hover': { bgcolor: 'action.hover' }
                  }}
                >
                  <Box>
                    <Typography variant='body2' sx={{ fontWeight: 700, color: 'text.primary' }}>
                      🌲 {t.treeCode} — {t.species?.localName}
                    </Typography>
                    <Typography variant='caption' sx={{ color: 'text.secondary' }}>
                      {t.species?.scientificName} • {t.area?.name}
                    </Typography>
                  </Box>
                  <Chip label={t.adoptionStatus} size='small' sx={{ bgcolor: '#E7F3EC', color: '#176B4D', fontWeight: 700 }} />
                </Box>
              ))}
            </Box>
          )}

          <Box sx={{ p: 2 }}>
            <Typography variant='caption' sx={{ fontWeight: 700, color: 'text.secondary', px: 1, display: 'block', mb: 1 }}>
              MODUL & HALAMAN SESUAI AKSES {roleLabel.toUpperCase()} ({filteredNav.length})
            </Typography>
            {filteredNav.map(nav => (
              <Box
                key={nav.href}
                onClick={() => {
                  setSearchOpen(false)
                  router.push(nav.href)
                }}
                sx={{
                  p: 1.5,
                  borderRadius: '8px',
                  cursor: 'pointer',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  '&:hover': { bgcolor: 'action.hover' }
                }}
              >
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                  <i className={nav.icon} style={{ fontSize: '1.2rem', color: '#176B4D' }} />
                  <Typography variant='body2' sx={{ fontWeight: 600, color: 'text.primary' }}>
                    {nav.label}
                  </Typography>
                </Box>
                <Chip label={nav.category} size='small' sx={{ bgcolor: 'action.hover', fontSize: '0.68rem' }} />
              </Box>
            ))}
          </Box>
        </DialogContent>
      </Dialog>
    </div>
  )
}

export default NavbarContent
