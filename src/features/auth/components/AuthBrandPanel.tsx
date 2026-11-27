'use client'

import Image from 'next/image'

import Typography from '@mui/material/Typography'

import type { AuthBrandPanelProps } from '../types'

const AuthBrandPanel = ({ headline, description, points = [] }: AuthBrandPanelProps) => {
  return (
    <div
      className='relative flex bs-full min-bs-[100dvh] flex-1 items-center justify-center overflow-hidden p-8 max-md:hidden lg:p-14'
      style={{ background: 'linear-gradient(160deg, #F5FBF7 0%, #E6F4EA 55%, #D6EDDF 100%)' }}
    >
      <div
        aria-hidden
        className='pointer-events-none absolute -top-24 -right-24 h-80 w-80 rounded-full'
        style={{ background: 'rgba(23, 107, 77, 0.10)' }}
      />
      <div
        aria-hidden
        className='pointer-events-none absolute -bottom-32 -left-24 h-96 w-96 rounded-full'
        style={{ background: 'rgba(23, 107, 77, 0.08)' }}
      />

      <div className='relative flex max-is-[480px] flex-col gap-7'>
        <Image
          src='/images/brand/kanopi-kita-full.png'
          alt='Kanopi Kita — Menghubungkan pohon dan manusia'
          width={1115}
          height={545}
          priority
          style={{ width: '100%', maxWidth: 250, height: 'auto' }}
        />

        <div>
          <Typography
            variant='h4'
            sx={{ fontWeight: 800, color: '#143D2C', lineHeight: 1.25, letterSpacing: '-0.02em' }}
          >
            {headline}
          </Typography>
          <Typography sx={{ color: '#4B6559', mt: 1.5, lineHeight: 1.7 }}>{description}</Typography>
        </div>

        {points.length > 0 && (
          <ul className='m-0 flex list-none flex-col gap-3 p-0'>
            {points.map(point => (
              <li key={point} className='flex items-start gap-2.5'>
                <i className='ri-checkbox-circle-fill mbs-0.5' style={{ color: '#176B4D', fontSize: '1.1rem' }} />
                <Typography sx={{ color: '#3E5A4D', fontSize: '0.925rem', lineHeight: 1.6 }}>{point}</Typography>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}

export default AuthBrandPanel
