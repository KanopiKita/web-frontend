import { z } from 'zod'

export const createScheduleSchema = z.object({
  taskType: z.enum(['monitoring', 'tree_inspection', 'tree_registration']),
  areaId: z.string().min(1, 'Pilih kawasan konservasi.'),
  assigneeId: z.string().min(1, 'Pilih petugas surveyor.'),
  priority: z.enum(['LOW', 'MEDIUM', 'HIGH', 'URGENT']),
  dueDate: z
    .string()
    .min(1, 'Tenggat waktu wajib diisi.')
    .refine(value => !Number.isNaN(new Date(`${value}T09:00:00.000Z`).getTime()), 'Tenggat waktu tidak valid.'),
  templateId: z.string().optional(),
  targetTreeId: z.string().optional()
})
