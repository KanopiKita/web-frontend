import { z } from 'zod'

export const createAdoptionOrderSchema = z.object({
  treeId: z.string().min(1, 'Pilih pohon siap adopsi.'),
  packageId: z.string().min(1, 'Pilih paket adopsi.')
})
