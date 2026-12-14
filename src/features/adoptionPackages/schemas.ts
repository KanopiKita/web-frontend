import { z } from 'zod'

const rupiah = z
  .string()
  .trim()
  .min(1, 'Harga wajib diisi.')
  .refine(
    value => Number.isInteger(Number(value)) && Number(value) > 0 && Number(value) <= 1000000000,
    'Harga harus bilangan bulat positif maksimal 1 miliar.'
  )

const count = (label: string) =>
  z
    .string()
    .trim()
    .min(1, `${label} wajib diisi.`)
    .refine(
      value => Number.isInteger(Number(value)) && Number(value) >= 1 && Number(value) <= 50,
      `${label} harus 1–50.`
    )

export const packageFormSchema = z
  .object({
    name: z.string().trim().min(2, 'Nama paket minimal 2 karakter.').max(120),
    description: z.string().trim().max(1000),
    amount: rupiah,
    benefits: z
      .array(
        z.object({
          value: z.string().trim().min(1, 'Benefit wajib diisi.').max(200)
        })
      )
      .max(30),
    minNames: count('Minimal nama'),
    maxNames: count('Maksimal nama'),
    active: z.boolean()
  })
  .refine(value => Number(value.maxNames) >= Number(value.minNames), {
    path: ['maxNames'],
    message: 'Maksimal nama harus lebih besar atau sama dengan minimal nama.'
  })
