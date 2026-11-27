import { z } from 'zod'

export const inviteUserSchema = z.object({
  name: z.string().trim().min(2, 'Nama minimal 2 karakter').max(120),
  email: z.string().trim().min(1, 'Email wajib diisi').max(254).email('Format email tidak valid'),
  phone: z.string().trim().max(32, 'Nomor telepon terlalu panjang'),
  password: z.string().min(8, 'Kata sandi minimal 8 karakter').max(128)
})

export const editUserSchema = z.object({
  name: z.string().trim().min(2, 'Nama minimal 2 karakter').max(120),
  phone: z.string().trim().max(32, 'Nomor telepon terlalu panjang')
})
