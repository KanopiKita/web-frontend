import { z } from 'zod'

const templateFieldFormSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(1, 'Nama field wajib diisi.')
      .regex(/^[a-zA-Z][a-zA-Z0-9_]*$/, 'Nama field hanya huruf, angka, dan underscore.'),
    label: z.string().trim().min(1, 'Label field wajib diisi.'),
    type: z.enum(['number', 'text', 'textarea', 'select', 'boolean', 'barcode']),
    required: z.boolean(),
    optionsText: z.string().optional(),
    min: z.number().optional(),
    max: z.number().optional()
  })
  .superRefine((field, ctx) => {
    if (
      field.type === 'select' &&
      !(field.optionsText || '')
        .split(',')
        .map(option => option.trim())
        .filter(Boolean).length
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['optionsText'],
        message: 'Isi minimal satu opsi dipisahkan koma.'
      })
    }
    if (
      field.type === 'number' &&
      typeof field.min === 'number' &&
      typeof field.max === 'number' &&
      field.min > field.max
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['max'],
        message: 'Nilai maksimal tidak boleh lebih kecil dari minimal.'
      })
    }
  })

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
    .min(0, 'Maksimal foto tidak boleh negatif.'),
  status: z.enum(['DRAFT', 'PUBLISHED']),
  fields: z.array(templateFieldFormSchema).min(1, 'Tambahkan minimal satu field formulir.')
})
