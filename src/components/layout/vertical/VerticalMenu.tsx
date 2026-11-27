'use client'

import { Fragment } from 'react'

import { useRouter } from 'next/navigation'

import { useTheme } from '@mui/material/styles'
import Chip from '@mui/material/Chip'
import Box from '@mui/material/Box'
import Avatar from '@mui/material/Avatar'
import Typography from '@mui/material/Typography'
import IconButton from '@mui/material/IconButton'

// Third-party Imports
import PerfectScrollbar from 'react-perfect-scrollbar'

// Type Imports
import type { VerticalMenuContextProps } from '@menu/components/vertical-menu/Menu'

// Component Imports
import { Menu, MenuItem, MenuSection } from '@menu/vertical-menu'

// Hook & API Imports
import useVerticalNav from '@menu/hooks/useVerticalNav'
import { KanopiApi, clearAuthSession, getStoredAuth } from '@/libs/apiClient'
import {
  useActiveRole,
  getMenuSectionsForRole,
  type RoleMenuSection
} from '@/libs/rbacConfig'

// Styled Component Imports
import StyledVerticalNavExpandIcon from '@menu/styles/vertical/StyledVerticalNavExpandIcon'

// Style Imports
import menuItemStyles from '@core/styles/vertical/menuItemStyles'
import menuSectionStyles from '@core/styles/vertical/menuSectionStyles'

type RenderExpandIconProps = {
  open?: boolean
  transitionDuration?: VerticalMenuContextProps['transitionDuration']
}

type Props = {
  scrollMenu: (container: any, isPerfectScrollbar: boolean) => void
}

const RenderExpandIcon = ({ open, transitionDuration }: RenderExpandIconProps) => (
  <StyledVerticalNavExpandIcon open={open} transitionDuration={transitionDuration}>
    <i className='ri-arrow-right-s-line' />
  </StyledVerticalNavExpandIcon>
)

const MenuGroupLabel = ({ label }: { label: string }) => (
  <Box
    component='li'
    role='presentation'
    sx={{
      listStyle: 'none',
      display: 'flex',
      alignItems: 'center',
      gap: 2.5,
      mt: 2,
      mb: 2,
      color: 'text.disabled',
      '&::before': {
        content: '""',
        height: '1px',
        width: '0.875rem',
        bgcolor: 'divider'
      },
      '&::after': {
        content: '""',
        height: '1px',
        flexGrow: 1,
        bgcolor: 'divider'
      },
      '& > span': {
        textTransform: 'uppercase',
        fontSize: '13px',
        lineHeight: 1.38462,
        letterSpacing: '0.4px',
        flexGrow: 0
      }
    }}
  >
    <span>{label}</span>
  </Box>
)

const VerticalMenu = ({ scrollMenu }: Props) => {
  const theme = useTheme()
  const router = useRouter()
  const verticalNavOptions = useVerticalNav()
  const { isBreakpointReached, isCollapsed, isHovered, transitionDuration } = verticalNavOptions
  const { user, role } = useActiveRole()

  const menuSections = getMenuSectionsForRole(role)

  const renderMenuItem = (item: RoleMenuSection['items'][number], key: string) => {
    if (item.children?.length) {
      return (
        <Fragment key={key}>
          <MenuGroupLabel label={item.label} />

          {item.children.map(child => (
            <MenuItem
              key={child.href}
              href={child.href}
              level={1}
              icon={child.icon ? <i className={child.icon} /> : <i className='ri-circle-fill' />}
            >
              {child.label}
            </MenuItem>
          ))}
        </Fragment>
      )
    }

    return (
      <MenuItem
        key={key}
        href={item.href}
        disabled={item.disabled}
        icon={<i className={item.icon} />}
        suffix={
          item.badge ? (
            <Chip
              label={item.badge.text}
              size='small'
              sx={{
                height: 20,
                fontSize: '0.68rem',
                bgcolor: item.badge.bg,
                color: item.badge.color,
                fontWeight: 700
              }}
            />
          ) : item.disabled ? (
            <i className='ri-lock-line' style={{ fontSize: '0.9rem' }} />
          ) : undefined
        }
      >
        {item.label}
      </MenuItem>
    )
  }

  const handleQuickLogout = async () => {
    try {
      const rt = getStoredAuth('refresh_token') || undefined

      await KanopiApi.logout(rt).catch(() => {})
    } finally {
      clearAuthSession()
      router.push('/login')
    }
  }

  const ScrollWrapper = isBreakpointReached ? 'div' : PerfectScrollbar
  const hideFooterDetails = !isBreakpointReached && isCollapsed && !isHovered

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', flex: '1 1 0%', minHeight: 0, overflow: 'hidden' }}>
      <Box sx={{ flex: '1 1 0%', minHeight: 0, overflow: 'hidden' }}>
        <ScrollWrapper
          {...(isBreakpointReached
            ? {
                className: 'bs-full overflow-y-auto overflow-x-hidden',
                onScroll: container => scrollMenu(container, false)
              }
            : {
                options: { wheelPropagation: false, suppressScrollX: true },
                onScrollY: container => scrollMenu(container, true)
              })}
        >
          <Menu
            popoutMenuOffset={{ mainAxis: 17 }}
            menuItemStyles={menuItemStyles(verticalNavOptions, theme)}
            renderExpandIcon={({ open }) => <RenderExpandIcon open={open} transitionDuration={transitionDuration} />}
            renderExpandedMenuItemIcon={{ icon: <i className='ri-circle-fill' /> }}
            menuSectionStyles={menuSectionStyles(verticalNavOptions, theme)}
          >
            {menuSections.map((sec, idx) =>
              sec.sectionLabel ? (
                <MenuSection key={sec.sectionLabel} label={sec.sectionLabel}>
                  {sec.items.map(item => renderMenuItem(item, `${sec.sectionLabel}-${item.href}`))}
                </MenuSection>
              ) : (
                sec.items.map(item => renderMenuItem(item, `${idx}-${item.href}`))
              )
            )}
          </Menu>
        </ScrollWrapper>
      </Box>

      {/* Bottom User Profile, Quick Role Switcher & Sign-Out Widget */}
      {!hideFooterDetails && (
        <Box
          sx={{
            p: 1.75,
            mx: 2,
            mb: 2,
            flexShrink: 0,
            borderRadius: '12px',
            bgcolor: 'action.hover',
            border: '1px solid',
            borderColor: 'divider',
            display: 'flex',
            flexDirection: 'column',
            gap: 1.25
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1 }}>
            <Box
              onClick={() => router.push('/settings/account')}
              sx={{ display: 'flex', alignItems: 'center', gap: 1.25, minWidth: 0, cursor: 'pointer' }}
            >
              <Avatar src='/images/avatars/1.png' sx={{ width: 34, height: 34, border: '2px solid #176B4D' }} />
              <Box sx={{ minWidth: 0 }}>
                <Typography
                  variant='caption'
                  sx={{
                    fontWeight: 700,
                    color: 'text.primary',
                    display: 'block',
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis'
                  }}
                >
                  {user.name}
                </Typography>
                <Chip
                  label='ADMINISTRATOR'
                  size='small'
                  sx={{
                    height: 16,
                    fontSize: '0.6rem',
                    bgcolor: '#E7F3EC',
                    color: '#176B4D',
                    fontWeight: 700
                  }}
                />
              </Box>
            </Box>
            <IconButton
              size='small'
              title='Keluar Cepat (Sign Out)'
              onClick={handleQuickLogout}
              sx={{ color: '#D94B4B', bgcolor: '#FDECEC', '&:hover': { bgcolor: '#fbd5d5' } }}
            >
              <i className='ri-logout-box-r-line' style={{ fontSize: '0.95rem' }} />
            </IconButton>
          </Box>
        </Box>
      )}
    </Box>
  )
}

export default VerticalMenu
