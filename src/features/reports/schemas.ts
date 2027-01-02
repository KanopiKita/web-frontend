import { z } from 'zod'

const date = z.union([z.literal(''), z.string().date()])

export const inventoryFiltersSchema = z.object({
  area_id: z.string(),
  start_date: date,
  end_date: date
}).refine(({ start_date, end_date }) => !start_date || !end_date || start_date <= end_date, {
  path: ['end_date'],
  message: 'Tanggal akhir harus sama atau setelah tanggal awal.'
})
