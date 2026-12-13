import { z } from 'zod'

const coordinate = (max: number) =>
  z
    .string()
    .trim()
    .min(1, 'Pilih titik di peta atau isi koordinat.')
    .refine(value => Number.isFinite(Number(value)) && Math.abs(Number(value)) <= max, 'Koordinat tidak valid.')
export const treeFormSchema = z.object({
  areaId: z.string().uuid('Pilih kawasan.'),
  speciesId: z.string().uuid('Pilih spesies.'),
  barcode: z.string().trim().max(200),
  latitude: coordinate(90),
  longitude: coordinate(180),
  health: z.enum(['UNASSESSED', 'HEALTHY', 'ATTENTION', 'UNHEALTHY', 'CRITICAL']),
  price: z
    .string()
    .trim()
    .refine(
      value => value === '' || (Number.isInteger(Number(value)) && Number(value) > 0 && Number(value) <= 1000000000),
      'Harga harus bilangan rupiah bulat, lebih dari 0 dan maksimal 1 miliar.'
    ),
  accuracy: z
    .string()
    .trim()
    .refine(
      value => value === '' || (Number.isFinite(Number(value)) && Number(value) >= 0),
      'Ketelitian posisi tidak valid.'
    )
})
export const treeReviewSchema = z.object({ notes: z.string().trim().min(5, 'Catatan minimal 5 karakter.') })

export const treeCreatePageSchema = z
  .object({
    mode: z.enum(['SINGLE', 'BULK']),
    areaId: z.string().uuid('Pilih kawasan.'),
    speciesId: z.string().uuid('Pilih spesies.'),
    barcode: z.string().trim().max(200),
    latitude: z.string(),
    longitude: z.string(),
    health: z.enum(['UNASSESSED', 'HEALTHY', 'ATTENTION', 'UNHEALTHY', 'CRITICAL']),
    price: z
      .string()
      .trim()
      .refine(
        value => value === '' || (Number.isInteger(Number(value)) && Number(value) > 0 && Number(value) <= 1000000000),
        'Harga harus bilangan rupiah bulat, lebih dari 0 dan maksimal 1 miliar.'
      ),
    accuracy: z
      .string()
      .trim()
      .refine(
        value => value === '' || (Number.isFinite(Number(value)) && Number(value) >= 0),
        'Ketelitian posisi tidak valid.'
      ),
    quantity: z.coerce.number().int().min(1, 'Minimal 1 pohon.').max(100, 'Maksimal 100 pohon per batch.'),
    templateId: z.string(),
    saveTemplate: z.boolean(),
    templateName: z.string().trim().max(120)
  })
  .superRefine((value, ctx) => {
    if (value.saveTemplate && !value.templateName) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['templateName'], message: 'Nama template wajib diisi.' })
    }
    if (value.mode === 'SINGLE') {
      const lat = Number(value.latitude)
      const lon = Number(value.longitude)
      if (!value.latitude.trim() || !Number.isFinite(lat) || Math.abs(lat) > 90) {
        ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['latitude'], message: 'Pilih titik di peta atau isi latitude.' })
      }
      if (!value.longitude.trim() || !Number.isFinite(lon) || Math.abs(lon) > 180) {
        ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['longitude'], message: 'Pilih titik di peta atau isi longitude.' })
      }
    }
  })
