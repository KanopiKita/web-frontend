'use client'

// React Imports
import { useState, useEffect } from 'react'
import type { ReactNode } from 'react'

// MUI Imports
import Zoom from '@mui/material/Zoom'
import { styled } from '@mui/material/styles'

interface ScrollToTopProps {
  className?: string
  children: ReactNode
}

const ScrollToTopStyled = styled('div')(({ theme }) => ({
  zIndex: 'var(--mui-zIndex-fab)',
  position: 'fixed',
  insetInlineEnd: theme.spacing(10),
  insetBlockEnd: theme.spacing(14)
}))

const ScrollToTop = (props: ScrollToTopProps) => {
  // Props
  const { children, className } = props
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const scrollEl = document.getElementById('kanopi-main-scroll')
    const handleScroll = () => {
      const top = scrollEl ? scrollEl.scrollTop : window.scrollY
      setVisible(top > 350)
    }

    if (scrollEl) {
      scrollEl.addEventListener('scroll', handleScroll, { passive: true })
    }
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => {
      if (scrollEl) scrollEl.removeEventListener('scroll', handleScroll)
      window.removeEventListener('scroll', handleScroll)
    }
  }, [])

  const handleClick = () => {
    const scrollEl = document.getElementById('kanopi-main-scroll')
    if (scrollEl) {
      scrollEl.scrollTo({ top: 0, behavior: 'smooth' })
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }
  }

  return (
    <Zoom in={visible}>
      <ScrollToTopStyled className={className} onClick={handleClick} role='presentation'>
        {children}
      </ScrollToTopStyled>
    </Zoom>
  )
}

export default ScrollToTop
