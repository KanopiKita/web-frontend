import { z } from 'zod'

export const formTemplateFormSchema = z.object({
  taskType: z.enum(['tree_registration', 'tree_inspection', 'monitoring']),
  version: z
    .number({ invalid_type_error: 'Nomor versi wajib diisi.' })
    .int('Nomor versi harus bilangan bulat.')
    .min(1, 'Nomor versi minimal 1.'),
  minPhotos: z
    .number({ invalid_type_error: 'Minimal foto wajib diisi.' })
    .int('Minimal foto harus bilangan bulat.')
    .min(0, 'Minimal foto tidak boleh negatif.'),
  maxPhotos: z
    .number({ invalid_type_error: 'Maksimal foto wajib diisi.' })
    .int('Maksimal foto harus bilangan bulat.')
    .min(0, 'Maksimal foto tidak boleh negatif.')
})
