import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

const PUBLIC_PATHS = ['/login', '/register', '/verify-email']
const ALWAYS_ALLOWED_PATHS = ['/dashboard', '/dashboard/settings/account', '/dashboard/about', '/session-unavailable']
const DETAIL_ROUTE_PREFIXES = ['/dashboard/areas/', '/dashboard/trees/', '/dashboard/surveys/']
const LOCKED_RBAC_ROUTES = ['/dashboard/roles', '/dashboard/permissions', '/dashboard/menus']

interface AccessPayload {
  is_superadmin?: boolean
  routes?: string[]
  permissions?: string[]
}

function matchesPermission(granted: string, required: string): boolean {
  if (granted === required || granted === '*') return true
  if (granted.endsWith('.*')) return required.startsWith(granted.slice(0, -1))

  return false
}

function isLockedRbacPath(pathname: string): boolean {
  const cleanPath = pathname.replace(/\/$/, '') || '/dashboard'
  return LOCKED_RBAC_ROUTES.some(route => cleanPath === route || cleanPath.startsWith(`${route}/`))
}

function isPathAllowed(pathname: string, access: AccessPayload): boolean {
  const cleanPath = pathname.replace(/\/$/, '') || '/dashboard'

  if (isLockedRbacPath(cleanPath)) return false
  if (cleanPath === '/' || cleanPath === '/home') return true
  if (ALWAYS_ALLOWED_PATHS.includes(cleanPath)) return true
  if (access.is_superadmin) return true

  const routes = access.routes ?? []

  if (cleanPath === '/dashboard/master/form-templates/create') {
    const permissions = access.permissions ?? []

    return (
      routes.includes('/dashboard/master/form-templates') &&
      permissions.some(granted => matchesPermission(granted, 'templates.create'))
    )
  }

  const detailPrefix = DETAIL_ROUTE_PREFIXES.find(prefix => cleanPath.startsWith(prefix))
  if (detailPrefix) {
    const remainder = cleanPath.slice(detailPrefix.length)
    if (remainder && !remainder.includes('/') && routes.includes(detailPrefix.slice(0, -1))) return true
  }

  return routes.includes(cleanPath)
}

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl

  if (
    pathname.startsWith('/_next') ||
    pathname.startsWith('/images') ||
    pathname.startsWith('/api') ||
    pathname === '/favicon.ico' ||
    pathname === '/mobile-tunnel.json'
  ) {
    return NextResponse.next()
  }

  if (pathname === '/session-unavailable') return NextResponse.next()

  const isPublic = PUBLIC_PATHS.some(path => pathname === path || pathname.startsWith(`${path}/`))
  const token = request.cookies.get('access_token')?.value

  const loginRedirect = () => {
    const url = new URL('/login', request.url)

    url.searchParams.set('redirect', pathname + request.nextUrl.search)
    const response = NextResponse.redirect(url)

    response.cookies.delete('access_token')

    return response
  }

  if (!token) return isPublic ? NextResponse.next() : loginRedirect()

  if (isLockedRbacPath(pathname)) {
    return new NextResponse('Fitur pengelolaan RBAC sudah dikunci. Hanya manajemen pengguna yang tersedia.', {
      status: 403
    })
  }

  try {
    const configured = process.env.INTERNAL_API_URL || process.env.NEXT_PUBLIC_API_URL
    const base = configured?.startsWith('http') ? configured : 'http://127.0.0.1:3100/v1'

    const result = await fetch(`${base.replace(/\/$/, '')}/me/access`, {
      headers: { Authorization: `Bearer ${token}` },
      cache: 'no-store',
      signal: AbortSignal.timeout(5000)
    })

    if (result.status === 401 || result.status === 403) {
      if (!isPublic) return loginRedirect()

      // Halaman publik (mis. /login) tetap bisa dibuka, tetapi cookie sesi
      // yang sudah tidak valid harus dibersihkan agar tidak memicu request
      // terproteksi/error izin berikutnya.
      const response = NextResponse.next()

      response.cookies.delete('access_token')

      return response
    }

    if (!result.ok) throw new Error('Session verification unavailable')

    const payload = await result.json()
    const access = (payload.data || payload) as AccessPayload
    const routes = access.routes ?? []
    const defaultRoute = routes.find(route => route === '/dashboard') ?? routes[0] ?? '/dashboard/settings/account'

    if (pathname === '/onboarding') {
      return NextResponse.redirect(new URL(defaultRoute, request.url))
    }

    if (isPublic) {
      if (pathname !== '/login') return NextResponse.next()

      return NextResponse.redirect(new URL(defaultRoute, request.url))
    }

    if (!isPathAllowed(pathname, access)) {
      return new NextResponse('Anda tidak memiliki akses halaman ini.', { status: 403 })
    }

    return NextResponse.next()
  } catch {
    if (isPublic) return NextResponse.next()

    const url = new URL('/session-unavailable', request.url)

    url.searchParams.set('redirect', pathname + request.nextUrl.search)

    return NextResponse.redirect(url)
  }
}

export const config = { matcher: ['/((?!_next/static|_next/image|favicon.ico|images/).*)'] }
