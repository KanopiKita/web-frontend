// Next Imports
import type { Metadata } from 'next'

// Component Imports
import Register from '@views/Register'

export const metadata: Metadata = {
  title: 'Daftar — Kanopi Kita',
  description: 'Daftarkan akun umum Kanopi Kita. Hak akses operasional diberikan setelah verifikasi.'
}

const RegisterPage = () => {
  return <Register />
}

export default RegisterPage
