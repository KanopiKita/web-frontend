import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

const PUBLIC_PATHS = ['/login', '/register', '/verify-email']
const ADMIN_ONLY = ['/users', '/admin/onboarding', '/master/species', '/master/form-templates', '/master/organizations', '/settings/system', '/settings/audit-log']

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl

  if (pathname.startsWith('/_next') || pathname.startsWith('/images') || pathname.startsWith('/api') || pathname === '/favicon.ico') return NextResponse.next()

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

  try {
    // Backend verifies signature, expiry, account state, and session revocation.
    const configured = process.env.INTERNAL_API_URL || process.env.NEXT_PUBLIC_API_URL
    const base = configured?.startsWith('http') ? configured : 'http://127.0.0.1:3000/v1'

    const result = await fetch(`${base.replace(/\/$/, '')}/me`, {
      headers: { Authorization: `Bearer ${token}` }, cache: 'no-store', signal: AbortSignal.timeout(5000)
    })

    if (result.status === 401 || result.status === 403) return isPublic ? NextResponse.next() : loginRedirect()

    if (!result.ok) throw new Error('Session verification unavailable')

    const payload = await result.json()
    const user = payload.data || payload
    const role = user.active_role || 'USER'

    if (!['SUPERADMIN', 'ADMIN', 'AREA_OWNER', 'SURVEYOR', 'ADOPTER', 'USER'].includes(role)) {
      return isPublic ? NextResponse.next() : new NextResponse('Akun tidak memiliki akses dashboard.', { status: 403 })
    }

    const isCommon = role === 'USER'
    const isSurveyor = role === 'SURVEYOR'

    if (pathname === '/onboarding') {
      return NextResponse.redirect(new URL('/dashboard', request.url))
    }

    if (isPublic) {
      if (pathname !== '/login') return NextResponse.next()

      const destination = isCommon ? '/dashboard' : isSurveyor ? '/settings/account' : '/dashboard'

      return NextResponse.redirect(new URL(destination, request.url))
    }

    if (isCommon && !['/dashboard', '/settings/account', '/about'].includes(pathname)) {
      return NextResponse.redirect(new URL('/dashboard', request.url))
    }

    if (isSurveyor && !['/settings/account', '/about'].includes(pathname)) {
      return NextResponse.redirect(new URL('/settings/account', request.url))
    }

    const restricted = ADMIN_ONLY.some(path => pathname === path || pathname.startsWith(`${path}/`))

    if (restricted && role !== 'SUPERADMIN') return new NextResponse('Anda tidak memiliki akses halaman ini.', { status: 403 })

    return NextResponse.next()
  } catch {
    if (isPublic) return NextResponse.next()

    return new NextResponse('Layanan verifikasi sesi belum tersedia. Silakan coba kembali.', { status: 503 })
  }
}

export const config = { matcher: ['/((?!_next/static|_next/image|favicon.ico|images/).*)'] }
