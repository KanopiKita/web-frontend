import { z } from 'zod'

export const loginSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, 'Email wajib diisi')
    .max(254, 'Email terlalu panjang')
    .email('Format email tidak valid'),
  password: z
    .string()
    .min(1, 'Kata sandi wajib diisi')
    .max(128, 'Kata sandi maksimal 128 karakter'),
  remember: z.boolean()
})

export type LoginSchemaValues = z.infer<typeof loginSchema>
