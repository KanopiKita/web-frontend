import { z } from 'zod'

const date = z.union([z.literal(''), z.string().date()])

export const auditFilterSchema = z.object({
  from: date,
  to: date,
  actor: z.string().trim().max(200),
  module: z.enum(['ALL', 'SPATIAL_GIS', 'SURVEY_SYNC', 'COMMERCE', 'INCIDENT', 'ASSIGNMENT', 'REGISTRY', 'ONBOARDING', 'RBAC']),
  q: z.string().trim().max(200)
}).refine(({ from, to }) => !from || !to || from <= to, {
  path: ['to'],
  message: 'Tanggal akhir harus sama atau setelah tanggal awal.'
})
