'use client'

// React Imports
import type { CSSProperties } from 'react'

// Next Imports
import Image from 'next/image'

// MUI Imports
import { useColorScheme } from '@mui/material'

// Hook Imports
import useVerticalNav from '@menu/hooks/useVerticalNav'
import { useSettings } from '@core/hooks/useSettings'

const Logo = ({ color }: { color?: CSSProperties['color'] }) => {
  const { isHovered, isBreakpointReached } = useVerticalNav()
  const { settings } = useSettings()
  const { mode, systemMode } = useColorScheme()

  const currentMode = mode === 'system' ? systemMode : mode
  const isDark = currentMode === 'dark'
  const collapsed = settings.layout === 'collapsed' && !isBreakpointReached && !isHovered

  return (
    <div
      className='flex items-center min-bs-[34px]'
      style={{
        backgroundColor: isDark ? 'rgba(255, 255, 255, 0.94)' : 'transparent',
        borderRadius: isDark ? 8 : 0,
        padding: isDark ? '3px 6px' : 0,
        flexShrink: 0
      }}
    >
      {collapsed ? (
        <Image
          src='/images/brand/kanopi-kita-mark.png'
          alt='Kanopi Kita'
          width={443}
          height={499}
          priority
          style={{ width: 26, height: 'auto', flexShrink: 0 }}
        />
      ) : (
        <Image
          src='/images/brand/kanopi-kita-wordmark.png'
          alt='Kanopi Kita'
          width={1115}
          height={451}
          priority
          style={{ width: 'auto', height: 32, maxWidth: 132, objectFit: 'contain' }}
        />
      )}
      <span className='sr-only' style={{ color }}>
        Kanopi Kita
      </span>
    </div>
  )
}

export default Logo
