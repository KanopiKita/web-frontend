import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  basePath: process.env.BASEPATH,
  distDir: process.env.NEXT_DIST_DIR || '.next',
  poweredByHeader: false,
  reactStrictMode: true,
  allowedDevOrigins: ['kanopiindonesia.id', '*.kanopiindonesia.id', 'localhost:3001'],
  experimental: {
    optimizePackageImports: ['@mui/material', '@mui/lab']
  },
  headers: async () => {
    return [
      {
        source: '/(.*)',
        headers: [
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff'
          },
          {
            key: 'X-Frame-Options',
            value: 'SAMEORIGIN'
          },
          {
            key: 'Referrer-Policy',
            value: 'strict-origin-when-cross-origin'
          },
          {
            key: 'Permissions-Policy',
            value: 'camera=(), microphone=(), geolocation=(self)'
          }
        ]
      }
    ]
  },
  redirects: async () => {
    return [
      {
        source: '/',
        destination: '/dashboard',
        permanent: true,
        locale: false
      },
      {
        source: '/users',
        destination: '/dashboard/users',
        permanent: false,
        locale: false
      },
      {
        source: '/home',
        destination: '/dashboard',
        permanent: false,
        locale: false
      },
      { source: '/areas', destination: '/dashboard/areas', permanent: false, locale: false },
      { source: '/areas/:id', destination: '/dashboard/areas/:id', permanent: false, locale: false },
      { source: '/trees', destination: '/dashboard/trees', permanent: false, locale: false },
      { source: '/surveys', destination: '/dashboard/surveys', permanent: false, locale: false },
      { source: '/adoptions', destination: '/dashboard/adoptions', permanent: false, locale: false },
      { source: '/carbon-certificates', destination: '/dashboard/carbon-certificates', permanent: false, locale: false },
      { source: '/incidents', destination: '/dashboard/incidents', permanent: false, locale: false },
      { source: '/calendar', destination: '/dashboard/calendar', permanent: false, locale: false },
      { source: '/about', destination: '/dashboard/about', permanent: false, locale: false },
      { source: '/admin/onboarding', destination: '/dashboard/admin/onboarding', permanent: false, locale: false },
      { source: '/admin/onboarding/:path*', destination: '/dashboard/admin/onboarding/:path*', permanent: false, locale: false },
      { source: '/master/:path*', destination: '/dashboard/master/:path*', permanent: false, locale: false },
      { source: '/settings/:path*', destination: '/dashboard/settings/:path*', permanent: false, locale: false }
    ]
  }
}

export default nextConfig
