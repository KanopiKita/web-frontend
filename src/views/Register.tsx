'use client'

// React Imports
import { useState } from 'react'

// Next Imports
import { useRouter } from 'next/navigation'

// MUI Imports
import Typography from '@mui/material/Typography'
import TextField from '@mui/material/TextField'
import IconButton from '@mui/material/IconButton'
import InputAdornment from '@mui/material/InputAdornment'
import Button from '@mui/material/Button'
import Alert from '@mui/material/Alert'

// Component Imports
import Link from '@components/Link'
import Logo from '@components/layout/shared/Logo'
import AuthBrandPanel from '@/features/auth/components/AuthBrandPanel'
import { KanopiApi } from '@/libs/apiClient'
import { saveVerificationSession } from '@/libs/verificationSession'

const Register = () => {
  // States
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [isPasswordShown, setIsPasswordShown] = useState(false)
  const [loading, setLoading] = useState(false)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)

  // Hooks
  const router = useRouter()

  const handleClickShowPassword = () => setIsPasswordShown(show => !show)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setErrorMsg(null)

    const trimmedName = fullName.trim()
    const trimmedEmail = email.trim()

    if (trimmedName.length < 2) {
      setErrorMsg('Nama lengkap minimal 2 karakter.')

      return
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setErrorMsg('Masukkan alamat email yang valid.')

      return
    }

    if (password.length < 8) {
      setErrorMsg('Kata sandi minimal 8 karakter.')

      return
    }

    if (password !== confirmPassword) {
      setErrorMsg('Konfirmasi kata sandi belum sama.')

      return
    }

    setLoading(true)

    try {
      const res = await KanopiApi.registerAccount({
        name: trimmedName,
        email: trimmedEmail,
        password
      })

      if (!res?.verification_token) {
        // Kompatibilitas bila backend lama belum mengembalikan token.
        router.push('/login')

        return
      }

      saveVerificationSession({
        token: res.verification_token,
        email: res.email || trimmedEmail,
        mode: res.verification_mode
      })
      router.push('/verify-email')
    } catch (err: any) {
      setErrorMsg(err?.message || 'Gagal mendaftarkan akun. Pastikan email belum terdaftar.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className='flex min-bs-[100dvh] is-full'>
      <AuthBrandPanel
        headline='Mulai perjalanan Anda bersama Kanopi Kita.'
        description='Daftar sebagai akun umum terlebih dahulu. Hak akses Pengelola Lahan, Admin, Surveyor, atau Adopter diberikan setelah proses verifikasi yang berlaku.'
        points={[
          'Registrasi tidak memberi akses operasional otomatis.',
          'Verifikasi email diperlukan sebelum masuk.',
          'Surveyor lapangan menggunakan aplikasi mobile.'
        ]}
      />

      <div className='relative flex bs-full min-bs-[100dvh] is-full flex-col items-center justify-center overflow-y-auto bg-backgroundPaper p-6 md:is-[520px] md:p-12'>
        <Link href='/' className='absolute block-start-5 inline-start-6 sm:block-start-[38px] sm:inline-start-[38px]'>
          <Logo />
        </Link>

        <div className='flex is-full max-is-[420px] flex-col gap-4 mbs-16 md:mbs-0'>
          <div>
            <Typography variant='h4' sx={{ fontWeight: 700, color: '#17251E' }}>
              Daftar Akun Baru
            </Typography>
            <Typography className='mbs-1' sx={{ color: '#66756D' }}>
              Cukup empat data. Hak akses operasional diberikan setelah verifikasi.
            </Typography>
          </div>

          {errorMsg && (
            <Alert severity='error' sx={{ borderRadius: '8px' }}>
              {errorMsg}
            </Alert>
          )}

          <form noValidate onSubmit={handleSubmit} className='flex flex-col gap-3.5'>
            <TextField
              fullWidth
              label='Nama Lengkap'
              value={fullName}
              onChange={e => setFullName(e.target.value)}
              placeholder='Contoh: Budi Hartono'
              autoComplete='name'
              required
            />

            <TextField
              fullWidth
              label='Email Aktif'
              type='email'
              value={email}
              onChange={e => setEmail(e.target.value)}
              placeholder='nama@email.com'
              autoComplete='email'
              helperText='Email ini menjadi identitas akun Anda.'
              required
            />

            <TextField
              fullWidth
              label='Password'
              value={password}
              onChange={e => setPassword(e.target.value)}
              type={isPasswordShown ? 'text' : 'password'}
              autoComplete='new-password'
              helperText='Minimal 8 karakter.'
              required
              slotProps={{
                input: {
                  endAdornment: (
                    <InputAdornment position='end'>
                      <IconButton
                        size='small'
                        edge='end'
                        onClick={handleClickShowPassword}
                        onMouseDown={e => e.preventDefault()}
                        aria-label={isPasswordShown ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
                      >
                        <i className={isPasswordShown ? 'ri-eye-off-line' : 'ri-eye-line'} />
                      </IconButton>
                    </InputAdornment>
                  )
                }
              }}
            />

            <TextField
              fullWidth
              label='Konfirmasi Password'
              value={confirmPassword}
              onChange={e => setConfirmPassword(e.target.value)}
              type={isPasswordShown ? 'text' : 'password'}
              autoComplete='new-password'
              error={Boolean(confirmPassword) && password !== confirmPassword}
              helperText={
                confirmPassword && password !== confirmPassword
                  ? 'Konfirmasi kata sandi belum sama.'
                  : undefined
              }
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
              {loading ? 'Memproses Pendaftaran...' : 'Daftar'}
            </Button>

            <Typography variant='caption' sx={{ color: '#7A8A81', textAlign: 'center', lineHeight: 1.5 }}>
              Dengan mendaftar, Anda menyetujui Syarat & Ketentuan serta Kebijakan Privasi Kanopi Kita.
            </Typography>

            <div className='flex justify-center items-center flex-wrap gap-1.5 mbs-1'>
              <Typography variant='body2' sx={{ color: '#66756D' }}>
                Sudah memiliki akun?
              </Typography>
              <Typography
                component={Link}
                href='/login'
                sx={{ color: '#176B4D', fontWeight: 700, fontSize: '0.875rem' }}
              >
                Masuk di sini
              </Typography>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}

export default Register
