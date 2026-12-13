import { z } from 'zod'

export const profileSchema = z.object({
  name: z.string().trim().min(2, 'Nama minimal 2 karakter').max(120, 'Nama maksimal 120 karakter'),
  phone: z.string().trim().max(32, 'Nomor telepon terlalu panjang')
})
