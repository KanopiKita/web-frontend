'use client'

import { Fragment, useState } from 'react'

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
import { Menu, MenuItem } from '@menu/vertical-menu'

// Hook & API Imports
import useVerticalNav from '@menu/hooks/useVerticalNav'
import { KanopiApi, clearAuthSession, getStoredAuth } from '@/libs/apiClient'
import { useAccess } from '@/features/access/hooks/useAccess'
import { pruneEmptyMenuGroups } from '@/features/access/lib'
import type { AccessMenuNode } from '@/features/access/types'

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

const MenuGroupLabel = ({
  label,
  collapsed,
  onToggle
}: {
  label: string
  collapsed: boolean
  onToggle: () => void
}) => (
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
      }
    }}
  >
    <Box
      component='button'
      type='button'
      aria-expanded={!collapsed}
      onClick={onToggle}
      sx={{
        all: 'unset',
        display: 'inline-flex',
        alignItems: 'center',
        gap: 1,
        cursor: 'pointer',
        borderRadius: '6px',
        px: 0.75,
        py: 0.25,
        color: 'text.disabled',
        transition: 'color 0.15s ease, background-color 0.15s ease',
        '&:hover, &:focus-visible': {
          color: 'text.primary',
          bgcolor: 'action.hover'
        },
        '& i': {
          fontSize: '1rem',
          transition: 'transform 0.2s ease',
          transform: collapsed ? 'rotate(-90deg)' : 'rotate(0deg)'
        },
        '& span': {
          textTransform: 'uppercase',
          fontSize: '13px',
          lineHeight: 1.38462,
          letterSpacing: '0.4px'
        }
      }}
    >
      <span>{label}</span>
      <i className='ri-arrow-down-s-line' />
    </Box>
  </Box>
)

const VerticalMenu = ({ scrollMenu }: Props) => {
  const theme = useTheme()
  const router = useRouter()
  const verticalNavOptions = useVerticalNav()
  const { isBreakpointReached, isCollapsed, isHovered, transitionDuration } = verticalNavOptions
  const { access } = useAccess()

  const menus = pruneEmptyMenuGroups(access?.menus ?? [])
  const primaryRole = access?.roles[0]
  const [collapsedGroups, setCollapsedGroups] = useState<Record<string, boolean>>({})

  const toggleGroup = (key: string) => {
    setCollapsedGroups(current => ({ ...current, [key]: !current[key] }))
  }

  const renderNode = (item: AccessMenuNode) => {
    const hasChildren = item.children.length > 0

    if (item.type === 'GROUP' || hasChildren) {
      const collapsed = Boolean(collapsedGroups[item.key])

      return (
        <Fragment key={item.key}>
          {item.show_label && (
            <MenuGroupLabel label={item.label} collapsed={collapsed} onToggle={() => toggleGroup(item.key)} />
          )}
          {hasChildren && !collapsed && item.children.map(child => renderNode(child))}
        </Fragment>
      )
    }

    return (
      <MenuItem key={item.key} href={item.href ?? '#'} level={0} icon={<i className={item.icon ?? 'ri-circle-fill'} />}>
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
                onScroll: (container: any) => scrollMenu(container, false)
              }
            : {
                options: { wheelPropagation: false, suppressScrollX: true },
                onScrollY: (container: any) => scrollMenu(container, true)
              })}
        >
          <Menu
            popoutMenuOffset={{ mainAxis: 17 }}
            menuItemStyles={menuItemStyles(verticalNavOptions, theme)}
            renderExpandIcon={({ open }) => <RenderExpandIcon open={open} transitionDuration={transitionDuration} />}
            renderExpandedMenuItemIcon={{ icon: <i className='ri-circle-fill' /> }}
            menuSectionStyles={menuSectionStyles(verticalNavOptions, theme)}
          >
            {menus.map(item => renderNode(item))}
          </Menu>
        </ScrollWrapper>
      </Box>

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
              onClick={() => router.push('/dashboard/settings/account')}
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
                  {access?.user.name ?? 'Pengguna'}
                </Typography>
                <Chip
                  label={primaryRole?.name ?? primaryRole?.code ?? 'USER'}
                  size='small'
                  sx={{
                    height: 16,
                    maxWidth: 150,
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
