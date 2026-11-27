'use client'

// React Imports
import { useEffect, useState } from 'react'

// Next Imports
import { useRouter } from 'next/navigation'

// MUI Imports
import Typography from '@mui/material/Typography'
import TextField from '@mui/material/TextField'
import Button from '@mui/material/Button'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'

// Component Imports
import Link from '@components/Link'
import Logo from '@components/layout/shared/Logo'
import AuthBrandPanel from '@/features/auth/components/AuthBrandPanel'
import { KanopiApi, persistAuthSession } from '@/libs/apiClient'
import { broadcastRoleChange, normalizeRoleCode } from '@/libs/rbacConfig'
import {
  clearVerificationSession,
  readVerificationSession,
  saveVerificationSession,
  type VerificationMode
} from '@/libs/verificationSession'

const VerifyEmail = () => {
  const router = useRouter()

  const [token, setToken] = useState<string | null>(null)
  const [email, setEmail] = useState('')
  const [mode, setMode] = useState<VerificationMode>('disabled')
  const [code, setCode] = useState('')
  const [password, setPassword] = useState('')
  const [showResend, setShowResend] = useState(false)
  const [ready, setReady] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)

  useEffect(() => {
    const stored = readVerificationSession()
    const queryEmail = new URLSearchParams(window.location.search).get('email') || ''

    if (stored?.token) {
      setToken(stored.token)
      setEmail(stored.email || queryEmail)
      setMode(stored.mode)
    } else {
      setEmail(queryEmail)
      setShowResend(true)
    }

    setReady(true)
  }, [])

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setNotice(null)

    if (!token) {
      setShowResend(true)
      setError('Sesi verifikasi tidak ditemukan. Kirim ulang token dengan email dan password Anda.')

      return
    }

    if (!code.trim()) {
      setError('Masukkan kode verifikasi.')

      return
    }

    setLoading(true)

    try {
      const res = await KanopiApi.verifyEmail({ token, code: code.trim() })

      persistAuthSession(res, false)
      sessionStorage.removeItem('kanopi_onboarding_dismissed')
      broadcastRoleChange({
        id: res.user?.id,
        name: res.user?.name || 'Pengguna Kanopi',
        email: res.user?.email || email,
        role: normalizeRoleCode(res.user?.role)
      })
      clearVerificationSession()
      router.push('/dashboard')
      router.refresh()
    } catch (err: any) {
      setError(err?.message || 'Verifikasi email gagal. Coba lagi.')
    } finally {
      setLoading(false)
    }
  }

  const handleResend = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setNotice(null)

    if (!email.trim() || !password) {
      setError('Isi email dan password untuk membuat ulang token verifikasi.')

      return
    }

    setLoading(true)

    try {
      const res = await KanopiApi.resendVerification({ email: email.trim(), password })

      setToken(res.verification_token)
      setMode((res.verification_mode as VerificationMode) || 'disabled')
      saveVerificationSession({
        token: res.verification_token,
        email: res.email || email.trim(),
        mode: res.verification_mode
      })
      setPassword('')
      setShowResend(false)
      setNotice('Token verifikasi baru dibuat. Silakan masukkan kode verifikasi.')
    } catch (err: any) {
      setError(err?.message || 'Gagal membuat ulang token verifikasi.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className='flex min-bs-[100dvh] is-full'>
      <AuthBrandPanel
        headline='Satu langkah lagi sebelum masuk.'
        description='Verifikasi email memastikan akun dan notifikasi penting sampai ke alamat yang benar. Setelah ini Anda dapat melanjutkan onboarding peran.'
        points={[
          'Kode verifikasi hanya berlaku untuk akun ini.',
          'Setelah terverifikasi, Anda diarahkan ke onboarding.',
          'Hak akses operasional tetap ditentukan setelah onboarding.'
        ]}
      />

      <div className='relative flex bs-full min-bs-[100dvh] is-full flex-col items-center justify-center overflow-y-auto bg-backgroundPaper p-6 md:is-[520px] md:p-12'>
        <Link href='/' className='absolute block-start-5 inline-start-6 sm:block-start-[38px] sm:inline-start-[38px]'>
          <Logo />
        </Link>

        <div className='flex is-full max-is-[420px] flex-col gap-4 mbs-16 md:mbs-0'>
          <div>
            <Typography variant='h4' sx={{ fontWeight: 700, color: '#17251E' }}>
              Verifikasi Email
            </Typography>
            <Typography className='mbs-1' sx={{ color: '#66756D' }}>
              {email ? (
                <>
                  Masukkan kode verifikasi untuk <strong>{email}</strong>.
                </>
              ) : (
                'Masukkan email dan password untuk membuat ulang token verifikasi.'
              )}
            </Typography>
          </div>

          {mode === 'dummy' && (
            <Alert severity='info' sx={{ borderRadius: '8px' }}>
              Mode demo: masukkan kode apa pun, misalnya <strong>123456</strong>. Email tidak benar-benar dikirim.
            </Alert>
          )}

          {mode === 'disabled' && (
            <Alert severity='warning' sx={{ borderRadius: '8px' }}>
              Pengiriman email belum dikonfigurasi. Hubungi administrator bila verifikasi tidak dapat diselesaikan.
            </Alert>
          )}

          {notice && (
            <Alert severity='success' sx={{ borderRadius: '8px' }}>
              {notice}
            </Alert>
          )}

          {error && (
            <Alert severity='error' sx={{ borderRadius: '8px' }}>
              {error}
            </Alert>
          )}

          {ready && token && (
            <form noValidate onSubmit={handleVerify} className='flex flex-col gap-3.5'>
              <TextField
                autoFocus
                fullWidth
                label='Kode Verifikasi'
                value={code}
                onChange={e => setCode(e.target.value)}
                placeholder='Contoh: 123456'
                slotProps={{ htmlInput: { inputMode: 'numeric', maxLength: 12 } }}
                required
              />

              <Button
                fullWidth
                variant='contained'
                type='submit'
                size='large'
                disabled={loading}
                sx={{
                  bgcolor: '#176B4D',
                  color: '#ffffff',
                  fontWeight: 600,
                  py: 1.5,
                  borderRadius: '10px',
                  textTransform: 'none',
                  fontSize: '1rem',
                  '&:hover': { bgcolor: '#104D39' }
                }}
              >
                {loading ? 'Memverifikasi...' : 'Verifikasi & Masuk'}
              </Button>

              <Button
                type='button'
                variant='text'
                onClick={() => {
                  setShowResend(value => !value)
                  setError(null)
                  setNotice(null)
                }}
                sx={{ textTransform: 'none', color: '#176B4D' }}
              >
                {showResend ? 'Sembunyikan kirim ulang' : 'Tidak punya token? Kirim ulang'}
              </Button>
            </form>
          )}

          {ready && showResend && (
            <Box component='form' noValidate onSubmit={handleResend} className='flex flex-col gap-3.5'>
              <Typography variant='subtitle2' sx={{ color: '#4B6559', fontWeight: 600 }}>
                Buat ulang token verifikasi
              </Typography>

              <TextField
                fullWidth
                label='Email Aktif'
                type='email'
                value={email}
                onChange={e => setEmail(e.target.value)}
                autoComplete='email'
                required
              />

              <TextField
                fullWidth
                label='Password'
                type='password'
                value={password}
                onChange={e => setPassword(e.target.value)}
                autoComplete='current-password'
                helperText='Password hanya dipakai untuk memastikan pemilik akun.'
                required
              />

              <Button
                fullWidth
                variant='outlined'
                type='submit'
                disabled={loading}
                sx={{ textTransform: 'none', fontWeight: 600, borderColor: '#176B4D', color: '#176B4D' }}
              >
                {loading ? 'Memproses...' : 'Kirim Ulang Token'}
              </Button>
            </Box>
          )}

          <div className='flex justify-center items-center flex-wrap gap-1.5 mbs-1'>
            <Typography variant='body2' sx={{ color: '#66756D' }}>
              Sudah terverifikasi?
            </Typography>
            <Typography
              component={Link}
              href='/login'
              sx={{ color: '#176B4D', fontWeight: 700, fontSize: '0.875rem' }}
            >
              Masuk
            </Typography>
          </div>
        </div>
      </div>
    </div>
  )
}

export default VerifyEmail
