import { z } from 'zod'

export const checkoutSchema = z.object({ paymentMethod: z.string().regex(/^[A-Z0-9]{2}$/, 'Pilih metode pembayaran') })

const httpsUrl = z
  .string()
  .url('URL tidak valid')
  .max(255)
  .refine(value => value.startsWith('https://'), 'Gunakan URL HTTPS')

export const gatewaySchema = z.object({
  enabled: z.boolean(),
  environment: z.enum(['sandbox', 'production']),
  merchantCode: z
    .string()
    .trim()
    .min(1, 'Kode merchant wajib diisi')
    .max(50)
    .regex(/^[a-zA-Z0-9]+$/, 'Kode merchant tidak valid'),
  apiKey: z.string().trim().max(512),
  callbackUrl: httpsUrl.pipe(
    z
      .string()
      .refine(
        value => new URL(value).pathname === '/v1/webhooks/payments/duitku',
        'Path harus /v1/webhooks/payments/duitku'
      )
  ),
  returnUrl: httpsUrl
})
