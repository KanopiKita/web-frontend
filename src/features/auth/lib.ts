export const AUTH_LOGIN_BRAND = {
  headline: 'Kelola kawasan, verifikasi lapangan, dan adopsi pohon dalam satu portal.',
  description:
    'Portal web Kanopi Kita dipakai oleh Pengelola Lahan, Admin Organisasi, dan Adopter. Surveyor tetap bekerja melalui aplikasi mobile.',
  points: [
    'Hak akses mengikuti peran yang diberikan pada akun Anda.',
    'Kandidat pohon ditinjau sebelum dipublikasikan.',
    'Satu pintu masuk untuk seluruh peran web.'
  ]
}

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase()
}
