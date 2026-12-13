'use client'

// React Imports
import { useRef, useState } from 'react'
import type { MouseEvent } from 'react'

// Next Imports
import { useRouter } from 'next/navigation'

// MUI Imports
import { styled } from '@mui/material/styles'
import Badge from '@mui/material/Badge'
import Avatar from '@mui/material/Avatar'
import Popper from '@mui/material/Popper'
import Fade from '@mui/material/Fade'
import Paper from '@mui/material/Paper'
import ClickAwayListener from '@mui/material/ClickAwayListener'
import MenuList from '@mui/material/MenuList'
import Typography from '@mui/material/Typography'
import Divider from '@mui/material/Divider'
import MenuItem from '@mui/material/MenuItem'
import Button from '@mui/material/Button'
import Chip from '@mui/material/Chip'

// Hook & API Imports
import { useSettings } from '@core/hooks/useSettings'
import { KanopiApi, clearAuthSession, getStoredAuth } from '@/libs/apiClient'
import { useAccess } from '@/features/access/hooks/useAccess'
import { isRouteAllowed } from '@/features/access/lib'

const BadgeContentSpan = styled('span')({
  width: 8,
  height: 8,
  borderRadius: '50%',
  cursor: 'pointer',
  backgroundColor: 'var(--mui-palette-success-main)',
  boxShadow: '0 0 0 2px var(--mui-palette-background-paper)'
})

const UserDropdown = () => {
  const [open, setOpen] = useState(false)
  const { access } = useAccess()
  const user = access?.user ?? { name: 'Pengguna', email: '' }
  const primaryRole = access?.roles[0]

  const anchorRef = useRef<HTMLDivElement>(null)
  const router = useRouter()
  const { settings } = useSettings()

  const handleDropdownOpen = () => {
    setOpen(prev => !prev)
  }

  const handleDropdownClose = (event?: MouseEvent<HTMLLIElement> | (MouseEvent | TouchEvent), url?: string) => {
    if (url) {
      router.push(url)
    }

    if (anchorRef.current && anchorRef.current.contains(event?.target as HTMLElement)) {
      return
    }

    setOpen(false)
  }

  const handleUserLogout = async () => {
    try {
      const refreshToken = getStoredAuth('refresh_token') || undefined
      await KanopiApi.logout(refreshToken).catch(() => {})
    } finally {
      clearAuthSession()
      setOpen(false)
      router.push('/login')
    }
  }

  return (
    <>
      <Badge
        ref={anchorRef}
        overlap='circular'
        badgeContent={<BadgeContentSpan onClick={handleDropdownOpen} />}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        className='mis-2'
      >
        <Avatar
          ref={anchorRef}
          alt={user.name}
          src='/images/avatars/1.png'
          onClick={handleDropdownOpen}
          className='cursor-pointer bs-[38px] is-[38px]'
        />
      </Badge>
      <Popper
        open={open}
        transition
        disablePortal
        placement='bottom-end'
        anchorEl={anchorRef.current}
        className='min-is-[260px] !mbs-4 z-[1]'
      >
        {({ TransitionProps, placement }) => (
          <Fade
            {...TransitionProps}
            style={{
              transformOrigin: placement === 'bottom-end' ? 'right top' : 'left top'
            }}
          >
            <Paper
              elevation={settings.skin === 'bordered' ? 0 : 8}
              {...(settings.skin === 'bordered' && { className: 'border' })}
            >
              <ClickAwayListener onClickAway={e => handleDropdownClose(e as MouseEvent | TouchEvent)}>
                <MenuList>
                  <div className='flex items-center plb-2 pli-4 gap-2' tabIndex={-1}>
                    <Avatar alt={user.name} src='/images/avatars/1.png' />
                    <div className='flex items-start flex-col'>
                      <Typography variant='body2' className='font-medium' color='text.primary'>
                        {user.name}
                      </Typography>
                      <Typography variant='caption'>{user.email}</Typography>
                      <Chip
                        label={primaryRole?.name ?? primaryRole?.code ?? 'USER'}
                        size='small'
                        sx={{
                          mt: 0.5,
                          height: 18,
                          fontSize: '0.65rem',
                          bgcolor: '#E7F3EC',
                          color: '#176B4D',
                          fontWeight: 700
                        }}
                      />
                    </div>
                  </div>
                  <Divider className='mlb-1' />
                  <MenuItem className='gap-3 pli-4' onClick={e => handleDropdownClose(e, '/dashboard/settings/account')}>
                    <i className='ri-shield-user-line' />
                    <Typography color='text.primary'>Kelola Akun & Peran</Typography>
                  </MenuItem>
                  {isRouteAllowed(access, '/dashboard/areas') && (
                    <MenuItem className='gap-3 pli-4' onClick={e => handleDropdownClose(e, '/dashboard/areas')}>
                      <i className='ri-map-2-line' />
                      <Typography color='text.primary'>Peta Kawasan WebGIS</Typography>
                    </MenuItem>
                  )}
                  {isRouteAllowed(access, '/dashboard/settings/system') && (
                    <MenuItem className='gap-3 pli-4' onClick={e => handleDropdownClose(e, '/dashboard/settings/system')}>
                      <i className='ri-key-2-line' />
                      <Typography color='text.primary'>Kredensial Map & Sistem</Typography>
                    </MenuItem>
                  )}
                  {isRouteAllowed(access, '/dashboard/users') && (
                    <MenuItem className='gap-3 pli-4' onClick={e => handleDropdownClose(e, '/dashboard/users')}>
                      <i className='ri-user-settings-line' />
                      <Typography color='text.primary'>Manajemen Pengguna & RBAC</Typography>
                    </MenuItem>
                  )}
                  <div className='flex items-center plb-1.5 pli-4'>
                    <Button
                      fullWidth
                      variant='contained'
                      color='error'
                      size='small'
                      endIcon={<i className='ri-logout-box-r-line' />}
                      onClick={handleUserLogout}
                    >
                      Keluar (Logout)
                    </Button>
                  </div>
                </MenuList>
              </ClickAwayListener>
            </Paper>
          </Fade>
        )}
      </Popper>
    </>
  )
}

export default UserDropdown
