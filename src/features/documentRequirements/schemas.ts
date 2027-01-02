import { z } from 'zod'

import { DOCUMENT_TYPE_CODES } from '@/libs/documents'

export const documentRequirementFormSchema = z.object({
  roleCode: z.enum(['ADOPTER', 'AREA_OWNER', 'SURVEYOR']),
  accountType: z.enum(['ALL', 'INDIVIDUAL', 'CORPORATE']),
  name: z
    .string()
    .trim()
    .min(2, 'Nama persyaratan minimal 2 karakter.')
    .max(120, 'Nama persyaratan maksimal 120 karakter.'),
  description: z.string().trim().max(500, 'Deskripsi maksimal 500 karakter.'),
  allowedTypes: z
    .array(z.enum(DOCUMENT_TYPE_CODES as [string, ...string[]]))
    .min(1, 'Pilih minimal satu tipe file yang diizinkan.'),
  maxSizeMb: z
    .number({ invalid_type_error: 'Ukuran maksimal wajib diisi.' })
    .int('Ukuran maksimal harus bilangan bulat.')
    .min(1, 'Ukuran maksimal minimal 1 MB.')
    .max(10, 'Ukuran maksimal maksimal 10 MB.'),
  isRequired: z.boolean(),
  isActive: z.boolean()
})
