import { z } from 'zod'

export const speciesFormSchema = z.object({
  localName: z.string().trim().min(2, 'Nama lokal minimal 2 karakter.').max(120),
  scientificName: z.string().trim().min(2, 'Nama ilmiah minimal 2 karakter.').max(200),
  family: z.string().trim().max(120),
  native: z.boolean(),
  iucnStatus: z.enum(['LC', 'NT', 'VU', 'EN', 'CR'])
})
