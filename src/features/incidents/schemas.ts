import { z } from 'zod'

export const createIncidentSchema = z.object({
  treeId: z.string().min(1, 'Pilih pohon terdampak'),
  severity: z.enum(['low', 'medium', 'high', 'critical']),
  description: z
    .string()
    .trim()
    .min(5, 'Deskripsi minimal 5 karakter')
    .max(2000, 'Deskripsi maksimal 2000 karakter')
})

export const resolutionSchema = z.object({
  notes: z.string().trim().min(5, 'Catat hasil tindakan minimal 5 karakter.').max(4000, 'Catatan maksimal 4.000 karakter.')
})
