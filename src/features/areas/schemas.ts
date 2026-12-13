import { z } from 'zod'

const position = z.tuple([z.number().finite().min(-180).max(180), z.number().finite().min(-90).max(90)])
const ring = z
  .array(position)
  .min(4)
  .refine(points => {
    const first = points[0],
      last = points[points.length - 1]
    return first[0] === last[0] && first[1] === last[1]
  }, 'Batas polygon harus tertutup.')
const polygon = z.array(ring).min(1)
export const geometrySchema = z.discriminatedUnion('type', [
  z.object({ type: z.literal('Polygon'), coordinates: polygon }),
  z.object({ type: z.literal('MultiPolygon'), coordinates: z.array(polygon).min(1) })
])
export const areaFormSchema = z.object({
  name: z.string().trim().min(2, 'Nama minimal 2 karakter.').max(200),
  description: z.string().trim().max(5000),
  org_id: z.string()
})

const optionalNumberText = z
  .string()
  .trim()
  .refine(value => value === '' || Number.isFinite(Number(value)), 'Harus berupa angka.')
  .refine(value => value === '' || Number(value) >= 0, 'Tidak boleh negatif.')

const requiredNumberText = optionalNumberText.refine(value => value !== '', 'Wajib diisi.')

export const areaProfileSchema = z.object({
  area_status: z.string().trim().max(100),
  rka_certificate_no: z.string().trim().max(200),
  rka_document_status: z.enum(['', 'NATIONAL', 'INTERNATIONAL', 'UNREGISTERED']),
  mitigation_start_date: z.string(),
  water_tank_count: optionalNumberText,
  water_tank_capacity_m3: optionalNumberText,
  water_facilities: z.string().trim().max(1000),
  maintenance_frequency: z.enum(['', 'ONCE_PER_YEAR', 'TWICE_PER_YEAR', 'MORE_THAN_TWICE']),
  local_community_count: optionalNumberText,
  fire_extinguishers: z.boolean(),
  conventional_firebreak: z.boolean(),
  fire_prevention_tech: z.boolean(),
  notes: z.string().trim().max(2000)
})

export const carbonStratumSchema = z.object({
  code: z.string().trim().min(1, 'Kode stratum wajib diisi.').max(50),
  name: z.string().trim().max(200),
  stratum_area_ha: requiredNumberText,
  sample_plot_area_ha: requiredNumberText,
  population_n: optionalNumberText,
  sample_n: optionalNumberText,
  t_student: optionalNumberText,
  mean_carbon_stock: optionalNumberText,
  standard_deviation: optionalNumberText,
  standard_error: optionalNumberText,
  ci95_mean: optionalNumberText,
  total_carbon_stock: optionalNumberText,
  ci95_total: optionalNumberText,
  sampling_error_pct: optionalNumberText,
  cv_ton: optionalNumberText,
  ton_c: optionalNumberText,
  ton_c_ha: optionalNumberText,
  ton_co2eq_ha: optionalNumberText
})

export const measurementSchema = z
  .object({
    tree_id: z.string().uuid('Pilih pohon.'),
    measured_at: z.string(),
    height_m: optionalNumberText,
    dbh_cm: optionalNumberText,
    health_status: z.enum(['', 'UNASSESSED', 'HEALTHY', 'ATTENTION', 'UNHEALTHY', 'CRITICAL']),
    fertilized: z.boolean(),
    watered: z.boolean(),
    photo_url: z.string().trim().url('URL foto tidak valid.').or(z.literal('')),
    notes: z.string().trim().max(2000)
  })
  .refine(
    value =>
      value.height_m !== '' ||
      value.dbh_cm !== '' ||
      value.health_status !== '' ||
      value.fertilized ||
      value.watered ||
      value.photo_url !== '',
    'Isi minimal satu data pengukuran atau dokumentasi.'
  )
