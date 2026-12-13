import { z } from 'zod'

const optionalEmail = z
  .string()
  .trim()
  .max(254, 'Email terlalu panjang')
  .refine(value => value === '' || z.string().email().safeParse(value).success, {
    message: 'Format email tidak valid'
  })

export const organizationFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Nama organisasi minimal 2 karakter')
    .max(160, 'Nama organisasi terlalu panjang'),
  type: z.enum(['COMMUNITY', 'NGO', 'GOVERNMENT', 'CORPORATE']),
  email: optionalEmail,
  phone: z.string().trim().max(32, 'Nomor telepon terlalu panjang'),
  website: z.string().trim().max(300, 'URL website terlalu panjang')
})

export const organizationMemberFormSchema = z.object({
  userId: z.string().min(1, 'Pilih akun pengguna'),
  roleCode: z.enum(['SURVEYOR', 'AREA_OWNER', 'SUPERADMIN'])
})
